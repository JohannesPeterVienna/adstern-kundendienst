import Foundation
import Capacitor
import StoreKit
import Security

/// Vollversion: einmaliger Kauf (nicht verbrauchbar) über StoreKit 2, dazu der Zähler der eigenen Einsätze im Schlüsselbund.
/// Die Regeln (drei Einsätze frei) stehen in docs/core.js (License); dieses Modul liefert nur Preis, Besitz und Zähler.
/// Es überträgt nichts an eigene Server; die Kaufabwicklung läuft ausschließlich über Apple.
@objc(VollversionPlugin)
public class VollversionPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "VollversionPlugin"
    public let jsName = "Vollversion"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "status", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "price", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "used", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "buy", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setUsed", returnType: CAPPluginReturnPromise)
    ]

    private var updates: Task<Void, Never>?

    override public func load() {
        // Käufe, die außerhalb der Kaufansicht bestätigt werden (z. B. „Kaufanfrage“ in der Familie): abschließen und der Oberfläche melden
        updates = Task.detached { [weak self] in
            for await result in Transaction.updates {
                // nur geprüfte Vorgänge; erst der Oberfläche melden (sie liest den Besitz neu), dann abschließen
                guard case .verified(let transaction) = result, transaction.productID == Self.service else { continue }
                let product = transaction.productID
                await MainActor.run { self?.notifyListeners("changed", data: ["product": product]) }
                await transaction.finish()
            }
        }
    }

    deinit { updates?.cancel() }

    // MARK: Besitz

    /// Besitzt die Apple-ID das Produkt? Liest die geprüften Berechtigungen, die StoreKit auch ohne Netz bereithält.
    /// Ergebnis: true = geprüft vorhanden, false = geprüft nicht vorhanden, nil = ungeklärt (ein Eintrag ließ sich nicht prüfen).
    private func owns(_ product: String) async -> Bool? {
        var unclear = false
        for await result in Transaction.currentEntitlements {
            switch result {
            case .verified(let transaction):
                if transaction.productID == product, transaction.revocationDate == nil { return true }
            case .unverified(let transaction, _):
                if transaction.productID == product { unclear = true }
            }
        }
        return unclear ? nil : false
    }

    @objc func status(_ call: CAPPluginCall) {
        guard let id = call.getString("product"), !id.isEmpty else { call.reject("product fehlt"); return }
        Task {
            // Besitz aus den geprüften Berechtigungen (auch ohne Netz); der Preis wird getrennt geladen (price)
            // ungeklärter Besitz: checked = false, die App behält dann ihren zuletzt bekannten Stand
            let owned = await self.owns(id)
            var out: [String: Any] = ["checked": owned != nil, "owned": owned == true]
            // Zähler nur melden, wenn der Schlüsselbund lesbar war; sonst gilt der Stand im Gerätespeicher
            if let used = Self.readUsed() { out["used"] = used }
            call.resolve(out)
        }
    }

    @objc func price(_ call: CAPPluginCall) {
        guard let id = call.getString("product"), !id.isEmpty else { call.reject("product fehlt"); return }
        Task {
            do {
                guard let product = try await Product.products(for: [id]).first else { call.reject("Produkt nicht gefunden"); return }
                call.resolve(["price": product.displayPrice])
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func buy(_ call: CAPPluginCall) {
        guard let id = call.getString("product"), !id.isEmpty else { call.reject("product fehlt"); return }
        Task {
            do {
                guard let product = try await Product.products(for: [id]).first else { call.reject("Produkt nicht gefunden"); return }
                let result = try await product.purchase()
                switch result {
                case .success(let verification):
                    if case .verified(let transaction) = verification {
                        await transaction.finish()
                        call.resolve(["owned": true])
                    } else {
                        call.reject("Kauf nicht bestätigt")
                    }
                case .pending:
                    call.resolve(["pending": true])
                case .userCancelled:
                    call.resolve(["cancelled": true])
                @unknown default:
                    call.resolve(["cancelled": true])
                }
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    @objc func restore(_ call: CAPPluginCall) {
        guard let id = call.getString("product"), !id.isEmpty else { call.reject("product fehlt"); return }
        Task {
            do {
                try await AppStore.sync()
                // ungeklärter Besitz ist kein „nicht gekauft“: dann gilt der Abgleich als nicht gelungen
                guard let owned = await self.owns(id) else { call.reject("Besitz ungeklärt"); return }
                call.resolve(["owned": owned])
            } catch {
                call.reject(error.localizedDescription)
            }
        }
    }

    // MARK: Zähler im Schlüsselbund (übersteht das Löschen der App; nur auf diesem Gerät, nicht in iCloud)

    private static let service = "at.adstern.servicebericht.vollversion"
    private static let account = "eigene-einsaetze"

    private static func query() -> [String: Any] {
        [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: service, kSecAttrAccount as String: account]
    }

    /// Liest den Zähler: 0, wenn es noch keinen Eintrag gibt; nil, wenn der Schlüsselbund nicht lesbar war (z. B. Gerät noch nie entsperrt).
    private static func readUsed() -> Int? {
        var q = query()
        q[kSecReturnData as String] = true
        q[kSecMatchLimit as String] = kSecMatchLimitOne
        var out: AnyObject?
        let status = SecItemCopyMatching(q as CFDictionary, &out)
        if status == errSecItemNotFound { return 0 }
        guard status == errSecSuccess, let data = out as? Data, let text = String(data: data, encoding: .utf8), let n = Int(text), n >= 0 else { return nil }
        return n
    }

    /// Nur der Zähler aus dem Schlüsselbund: ohne Netz, für den Start der App.
    @objc func used(_ call: CAPPluginCall) {
        if let n = Self.readUsed() { call.resolve(["used": n]) } else { call.reject("Schlüsselbund nicht lesbar") }
    }

    /// Schreibt den Zähler; er geht nie zurück. Meldet einen Fehler, wenn der Schlüsselbund nicht erreichbar war (die App holt es dann nach).
    @objc func setUsed(_ call: CAPPluginCall) {
        guard let current = Self.readUsed() else { call.reject("Schlüsselbund nicht lesbar"); return }
        let n = max(call.getInt("used") ?? 0, current)
        let data = Data(String(n).utf8)
        var status = SecItemUpdate(Self.query() as CFDictionary, [kSecValueData as String: data] as CFDictionary)
        if status == errSecItemNotFound {
            var add = Self.query()
            add[kSecValueData as String] = data
            add[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
            status = SecItemAdd(add as CFDictionary, nil)
        }
        if status == errSecSuccess { call.resolve(["used": n]) } else { call.reject("Schlüsselbund nicht schreibbar (\(status))") }
    }
}

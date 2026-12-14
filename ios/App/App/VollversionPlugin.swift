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
        CAPPluginMethod(name: "buy", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "restore", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "setUsed", returnType: CAPPluginReturnPromise)
    ]

    private var updates: Task<Void, Never>?

    override public func load() {
        // Käufe, die außerhalb der Kaufansicht bestätigt werden (z. B. „Kaufanfrage“ in der Familie): abschließen und der Oberfläche melden
        updates = Task.detached { [weak self] in
            for await result in Transaction.updates {
                if case .verified(let transaction) = result {
                    await transaction.finish()
                    self?.notifyListeners("changed", data: ["product": transaction.productID])
                }
            }
        }
    }

    deinit { updates?.cancel() }

    // MARK: Besitz

    /// Besitzt die Apple-ID das Produkt? Liest die geprüften Berechtigungen, die StoreKit auch ohne Netz bereithält.
    private func owns(_ product: String) async -> Bool {
        for await result in Transaction.currentEntitlements {
            if case .verified(let transaction) = result, transaction.productID == product, transaction.revocationDate == nil {
                return true
            }
        }
        return false
    }

    @objc func status(_ call: CAPPluginCall) {
        guard let id = call.getString("product"), !id.isEmpty else { call.reject("product fehlt"); return }
        Task {
            let owned = await self.owns(id)
            var price = ""
            if let product = try? await Product.products(for: [id]).first { price = product.displayPrice }
            call.resolve(["checked": true, "owned": owned, "price": price, "used": Self.readUsed()])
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
                call.resolve(["owned": await self.owns(id)])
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

    private static func readUsed() -> Int {
        var q = query()
        q[kSecReturnData as String] = true
        q[kSecMatchLimit as String] = kSecMatchLimitOne
        var out: AnyObject?
        guard SecItemCopyMatching(q as CFDictionary, &out) == errSecSuccess, let data = out as? Data,
              let text = String(data: data, encoding: .utf8), let n = Int(text), n > 0 else { return 0 }
        return n
    }

    /// Schreibt den Zähler; er geht nie zurück.
    @objc func setUsed(_ call: CAPPluginCall) {
        let wanted = call.getInt("used") ?? 0
        let n = max(wanted, Self.readUsed())
        let data = Data(String(n).utf8)
        let status = SecItemUpdate(Self.query() as CFDictionary, [kSecValueData as String: data] as CFDictionary)
        if status == errSecItemNotFound {
            var add = Self.query()
            add[kSecValueData as String] = data
            add[kSecAttrAccessible as String] = kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly
            SecItemAdd(add as CFDictionary, nil)
        }
        call.resolve(["used": n])
    }
}

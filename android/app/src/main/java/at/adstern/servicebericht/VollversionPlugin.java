package at.adstern.servicebericht;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Vollversion auf Android: einmaliger Kauf (nicht verbrauchbar) über Google Play Billing, dazu der Zähler der eigenen Einsätze.
 * Gleiche Schnittstelle wie das iPhone-Modul (ios/App/App/VollversionPlugin.swift): status, price, used, buy, restore, setUsed
 * und die Meldung „changed“. Die Regeln (drei Einsätze frei) stehen in docs/core.js (License); dieses Modul liefert nur Preis,
 * Besitz und Zähler. Es überträgt nichts an eigene Server; die Kaufabwicklung läuft ausschließlich über Google Play.
 *
 * Unterschied zum iPhone, ehrlich: Android hat keinen Schlüsselbund, der das Löschen der App übersteht. Der Zähler liegt in den
 * App-Einstellungen (SharedPreferences, keine Android-Sicherung: allowBackup=false) und beginnt nach einer Neuinstallation bei 0.
 * Ein Kauf ist an das Google-Konto gebunden und kommt über „Käufe wiederherstellen“ oder beim Start zurück.
 *
 * Zustand des laufenden Kaufs (offenerKauf, offenesProdukt, besitzFuer) wird nur auf dem Hauptthread gelesen und geändert.
 * Jede Antwort gehört zu genau einem Aufruf: eine Besitzabfrage beendet nur ihren eigenen Kauf, und Meldungen vor dem Start
 * des Kaufdialogs beenden keinen laufenden Kauf (Konsortium Lauf 11b, Codex-Nachweis SHK-J13).
 * Grenze, ehrlich: onPurchasesUpdated trägt keine Kennung des Aufrufs. Eine verspätete Meldung eines früheren Kaufs, die erst
 * NACH dem Start eines neuen Kaufdialogs eintrifft, wird dem neuen Kauf zugerechnet. Geld geht dabei nicht verloren: ein
 * bezahlter Kauf wird immer bestätigt, und der Besitz wird beim Start, bei der Rückkehr und beim Wiederherstellen neu gelesen.
 * Kommt nach dem Kaufdialog gar keine Meldung, fragt das Modul bei der Rückkehr in die App selbst den Besitz ab (Lauf 11c).
 */
@CapacitorPlugin(name = "Vollversion")
public class VollversionPlugin extends Plugin {

    private static final String SPEICHER = "vollversion";
    private static final String ZAEHLER = "eigene-einsaetze";

    private BillingClient client;
    private final Handler haupt = new Handler(Looper.getMainLooper());
    private boolean beendet = false;
    /** Der laufende Kauf: seine Antwort kommt über onPurchasesUpdated. Es gibt höchstens einen (die App sperrt die Tasten). */
    private PluginCall offenerKauf;
    private String offenesProdukt;
    /** Für diesen Kauf läuft bereits eine Besitzabfrage nach „gehört schon diesem Konto“ (höchstens eine je Kauf). */
    private PluginCall besitzFuer;
    /** Für diesen Kauf wurde der Kaufdialog von Google Play gestartet. Meldungen davor gehören zu keinem laufenden Kauf. */
    private PluginCall gestartet;

    @Override
    public void load() {
        client = BillingClient.newBuilder(getContext())
            .setListener((r, kaeufe) -> aufHaupt(() -> kaufGemeldet(r, kaeufe)))
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build();
    }

    /**
     * Rückkehr in die App, während ein Kauf läuft, dessen Dialog gestartet war: Google hat noch nichts gemeldet. Nach kurzer
     * Wartezeit (die Meldung kommt meist gleich nach der Rückkehr) fragt das Modul selbst den Besitz ab und beendet den Kauf
     * mit diesem Ergebnis – sonst bliebe er offen, und auch „Käufe wiederherstellen“ bliebe gesperrt (Codex, Lauf 11c).
     */
    @Override
    protected void handleOnResume() {
        super.handleOnResume();
        PluginCall call = offenerKauf;
        if (call == null || gestartet != call) return;
        haupt.postDelayed(() -> besitzStattMeldung(call), 4000L);
    }

    @Override
    protected void handleOnDestroy() {
        beendet = true;
        haupt.removeCallbacksAndMessages(null);
        if (client != null) client.endConnection();
    }

    private void aufHaupt(Runnable r) {
        if (beendet) return;
        if (Looper.myLooper() == Looper.getMainLooper()) r.run(); else haupt.post(() -> { if (!beendet) r.run(); });
    }

    // ---------- Verbindung zu Google Play ----------

    private interface Weiter { void los(); }
    private interface Scheitern { void mit(String grund); }

    /** Verbindet bei Bedarf und ruft dann „weiter“ auf; ohne Verbindung „scheitern“ mit Grund. */
    private void verbunden(Weiter weiter, Scheitern scheitern) {
        if (beendet) { scheitern.mit("beendet"); return; }
        if (client.isReady()) { weiter.los(); return; }
        client.startConnection(new BillingClientStateListener() {
            private boolean fertig = false;
            @Override public void onBillingSetupFinished(BillingResult r) {
                if (fertig) return; fertig = true;
                if (r.getResponseCode() == BillingClient.BillingResponseCode.OK) aufHaupt(weiter::los);
                else aufHaupt(() -> scheitern.mit("Google Play nicht erreichbar (" + r.getResponseCode() + ")"));
            }
            @Override public void onBillingServiceDisconnected() {
                if (fertig) return; fertig = true;
                aufHaupt(() -> scheitern.mit("Google Play getrennt"));
            }
        });
    }

    // ---------- Besitz ----------

    /** Ergebnis einer Besitzabfrage: owned null = ungeklärt (Abfrage gescheitert); wartet = ein Kauf wartet noch auf die Zahlung. */
    private interface Besitz { void ist(Boolean owned, boolean wartet, String grund); }

    /**
     * Fragt Google Play nach den Käufen dieses Kontos (Play hält sie auch ohne Netz bereit). Ein bezahlter, noch nicht bestätigter
     * Kauf wird hier bestätigt (acknowledge) – sonst erstattet Google ihn nach drei Tagen. Ein Kauf, der noch auf Zahlung wartet
     * (PENDING), gilt nicht als Besitz. Die Antwort kommt immer auf dem Hauptthread.
     */
    private void besitz(String produkt, Besitz antwort) {
        verbunden(() -> client.queryPurchasesAsync(
            QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
            (r, kaeufe) -> {
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    aufHaupt(() -> antwort.ist(null, false, "Abfrage gescheitert (" + r.getResponseCode() + ")")); return;
                }
                boolean owned = false, wartet = false;
                for (Purchase k : kaeufe) {
                    if (!k.getProducts().contains(produkt)) continue;
                    if (k.getPurchaseState() == Purchase.PurchaseState.PURCHASED) { owned = true; bestaetige(k); }
                    else if (k.getPurchaseState() == Purchase.PurchaseState.PENDING) wartet = true;
                }
                final boolean o = owned, w = wartet;
                aufHaupt(() -> antwort.ist(o, w, null));
            }), (grund) -> aufHaupt(() -> antwort.ist(null, false, grund)));
    }

    private void bestaetige(Purchase k) { bestaetige(k, 0); }

    /**
     * Bestätigt einen bezahlten Kauf. Scheitert es – auch schon beim Verbindungsaufbau –, folgen bis zu drei weitere Versuche
     * nach 5, 10 und 15 Sekunden; danach bei der nächsten Besitzabfrage (Start, Rückkehr in die App, Wiederherstellen).
     */
    private void bestaetige(Purchase k, int versuch) {
        if (beendet || k.isAcknowledged()) return;
        verbunden(() -> client.acknowledgePurchase(
            AcknowledgePurchaseParams.newBuilder().setPurchaseToken(k.getPurchaseToken()).build(), (r) -> {
                int c = r.getResponseCode();
                if (c == BillingClient.BillingResponseCode.OK || c == BillingClient.BillingResponseCode.ITEM_NOT_OWNED) return;
                spaeter(k, versuch);
            }), (grund) -> spaeter(k, versuch));
    }

    private void spaeter(Purchase k, int versuch) {
        if (beendet || versuch >= 3) return;
        haupt.postDelayed(() -> bestaetige(k, versuch + 1), 5000L * (versuch + 1));
    }

    @PluginMethod
    public void status(PluginCall call) {
        String id = call.getString("product", "");
        if (id == null || id.isEmpty()) { call.reject("product fehlt"); return; }
        besitz(id, (owned, wartet, grund) -> {
            // ungeklärter Besitz: checked = false, die App behält dann ihren zuletzt bekannten Stand
            JSObject out = new JSObject();
            out.put("checked", owned != null);
            out.put("owned", owned != null && owned);
            out.put("used", liesZaehler());
            call.resolve(out);
        });
    }

    @PluginMethod
    public void restore(PluginCall call) {
        String id = call.getString("product", "");
        if (id == null || id.isEmpty()) { call.reject("product fehlt"); return; }
        // Google Play hat keinen eigenen Abgleich wie Apple: die aktuelle Kaufliste des Kontos ist die Antwort.
        // Ungeklärter Besitz ist kein „nicht gekauft“: dann gilt der Abgleich als nicht gelungen.
        besitz(id, (owned, wartet, grund) -> {
            if (owned == null) { call.reject(grund == null ? "Besitz ungeklärt" : grund); return; }
            JSObject out = new JSObject();
            out.put("owned", owned);
            call.resolve(out);
        });
    }

    // ---------- Preis und Kauf ----------

    private interface Produkt { void ist(ProductDetails p, String grund); }

    private void produkt(String id, Produkt antwort) {
        List<QueryProductDetailsParams.Product> liste = Collections.singletonList(
            QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
        verbunden(() -> client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(liste).build(), (r, ergebnis) -> {
            if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) { antwort.ist(null, "Produktabfrage gescheitert (" + r.getResponseCode() + ")"); return; }
            for (ProductDetails p : ergebnis.getProductDetailsList()) {
                if (id.equals(p.getProductId())) { antwort.ist(p, null); return; }
            }
            antwort.ist(null, "Produkt nicht gefunden");
        }), (grund) -> antwort.ist(null, grund));
    }

    private static String preis(ProductDetails p) {
        ProductDetails.OneTimePurchaseOfferDetails o = p.getOneTimePurchaseOfferDetails();
        return o == null ? null : o.getFormattedPrice();
    }

    @PluginMethod
    public void price(PluginCall call) {
        String id = call.getString("product", "");
        if (id == null || id.isEmpty()) { call.reject("product fehlt"); return; }
        produkt(id, (p, grund) -> {
            String text = p == null ? null : preis(p);
            if (text == null) { call.reject(grund == null ? "Kein Preis" : grund); return; }
            JSObject out = new JSObject();
            out.put("price", text);
            call.resolve(out);
        });
    }

    @PluginMethod
    public void buy(PluginCall call) {
        String id = call.getString("product", "");
        if (id == null || id.isEmpty()) { call.reject("product fehlt"); return; }
        aufHaupt(() -> {
            if (offenerKauf != null) { call.reject("Ein Kauf läuft bereits"); return; }
            // ab hier gehört der Kauf zu diesem Aufruf; jede spätere Antwort wird an ihm gemessen
            offenerKauf = call;
            offenesProdukt = id;
            produkt(id, (p, grund) -> aufHaupt(() -> {
                if (offenerKauf != call) return;
                if (p == null || preis(p) == null) { schliesseKauf(call, false, false, false, grund == null ? "Produkt nicht kaufbar" : grund); return; }
                if (getActivity() == null || getActivity().isFinishing()) { schliesseKauf(call, false, false, false, "Ansicht nicht bereit"); return; }
                List<BillingFlowParams.ProductDetailsParams> teile = new ArrayList<>();
                teile.add(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(p).build());
                gestartet = call;
                BillingResult r = client.launchBillingFlow(getActivity(), BillingFlowParams.newBuilder().setProductDetailsParamsList(teile).build());
                if (r.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
                    besitzStattMeldung(call);
                } else if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    schliesseKauf(call, false, false, false, "Kauf nicht gestartet (" + r.getResponseCode() + ")");
                }
                // bei OK kommt die Antwort über kaufGemeldet
            }));
        });
    }

    /**
     * „Gehört schon diesem Konto“ ist keine Freischaltung: der Besitz wird bei Google Play nachgefragt (dabei auch bestätigt).
     * Höchstens eine Abfrage je Kauf, auch wenn Google dieselbe Meldung zweimal liefert (synchron und über onPurchasesUpdated).
     * Bezahlt → freigeschaltet; Zahlung ausstehend → wartet; kein Eintrag → nicht abgeschlossen; ungeklärt → Fehler.
     */
    private void besitzStattMeldung(PluginCall call) {
        if (call == null || offenerKauf != call || besitzFuer == call) return;
        besitzFuer = call;
        String produkt = offenesProdukt;
        besitz(produkt, (owned, wartet, grund) -> {
            if (owned != null && owned) schliesseKauf(call, true, false, false, null);
            else if (wartet) schliesseKauf(call, false, true, false, null);
            else schliesseOffen(call);
        });
    }

    /** Ergebnis ungeklärt: der Kauf endet mit „unclear“ – die App sagt das so und verweist auf das Wiederherstellen. */
    private void schliesseOffen(PluginCall call) {
        if (call == null || offenerKauf != call) return;
        offenerKauf = null; offenesProdukt = null; besitzFuer = null; gestartet = null;
        JSObject out = new JSObject();
        out.put("unclear", true);
        call.resolve(out);
    }

    /** Beendet den Kauf „call“ genau einmal – und nur, wenn er noch der laufende ist. */
    private void schliesseKauf(PluginCall call, boolean owned, boolean pending, boolean cancelled, String fehler) {
        if (call == null || offenerKauf != call) return;
        offenerKauf = null;
        offenesProdukt = null;
        besitzFuer = null;
        gestartet = null;
        if (fehler != null) { call.reject(fehler); return; }
        JSObject out = new JSObject();
        if (owned) out.put("owned", true);
        else if (pending) out.put("pending", true);
        else out.put("cancelled", cancelled);
        call.resolve(out);
    }

    /**
     * Antwort von Google Play auf einen Kauf – auch für Käufe, die später bestätigt werden (z. B. Barzahlung, Familienfreigabe).
     * Läuft auf dem Hauptthread und gilt immer für den Kauf, der in diesem Moment offen ist.
     */
    private void kaufGemeldet(BillingResult r, List<Purchase> kaeufe) {
        int code = r.getResponseCode();
        PluginCall call = offenerKauf;
        String produkt = offenesProdukt;
        // Eine Meldung, bevor der Kaufdialog dieses Kaufs gestartet ist, kann nur verspätet von einem früheren Kauf stammen:
        // sie beendet den laufenden Kauf nicht (bezahlte Käufe darin werden trotzdem bestätigt und gemeldet)
        if (call != null && gestartet != call) { call = null; produkt = null; }
        // bezahlte Einträge immer zuerst: bestätigen (sonst erstattet Google) – auch wenn schon eine Besitzabfrage läuft
        boolean gekauft = false, wartet = false;
        if (code == BillingClient.BillingResponseCode.OK && kaeufe != null) {
            for (Purchase k : kaeufe) {
                if (produkt != null && !k.getProducts().contains(produkt)) continue;
                if (k.getPurchaseState() == Purchase.PurchaseState.PURCHASED) { gekauft = true; bestaetige(k); }
                else if (k.getPurchaseState() == Purchase.PurchaseState.PENDING) wartet = true;
            }
        }
        if (call != null && besitzFuer == call) { // die Besitzabfrage zu diesem Kauf läuft schon; ein bezahlter Eintrag entscheidet sofort
            if (gekauft) schliesseKauf(call, true, false, false, null);
            return;
        }
        if (code == BillingClient.BillingResponseCode.OK && kaeufe != null) {
            if (call != null) {
                if (gekauft) schliesseKauf(call, true, false, false, null);
                else if (wartet) schliesseKauf(call, false, true, false, null);
                else schliesseKauf(call, false, false, false, "Kauf nicht bestätigt");
            } else if (gekauft) {
                // ein früher ausstehender Kauf ist jetzt bezahlt: die Oberfläche liest den Besitz neu
                JSObject data = new JSObject();
                data.put("product", "");
                notifyListeners("changed", data);
            }
        } else if (code == BillingClient.BillingResponseCode.USER_CANCELED) {
            schliesseKauf(call, false, false, true, null);
        } else if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            besitzStattMeldung(call);
        } else {
            schliesseKauf(call, false, false, false, "Kauf gescheitert (" + code + ")");
        }
    }

    // ---------- Zähler der eigenen Einsätze ----------

    private SharedPreferences speicher() {
        return getContext().getSharedPreferences(SPEICHER, Context.MODE_PRIVATE);
    }

    private int liesZaehler() {
        int n = speicher().getInt(ZAEHLER, 0);
        return Math.max(0, n);
    }

    @PluginMethod
    public void used(PluginCall call) {
        JSObject out = new JSObject();
        out.put("used", liesZaehler());
        call.resolve(out);
    }

    /** Schreibt den Zähler; er geht nie zurück. synchronized: zwei gleichzeitige Aufrufe verlieren keine Erhöhung. */
    @PluginMethod
    public synchronized void setUsed(PluginCall call) {
        Integer neu = call.getInt("used", 0);
        int n = Math.max(neu == null ? 0 : neu, liesZaehler());
        if (!speicher().edit().putInt(ZAEHLER, n).commit()) { call.reject("Zähler nicht schreibbar"); return; }
        JSObject out = new JSObject();
        out.put("used", n);
        call.resolve(out);
    }
}

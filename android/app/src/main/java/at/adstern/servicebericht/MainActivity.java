package at.adstern.servicebericht;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        // eigenes Kaufmodul (Google Play Billing), gleiche Schnittstelle wie auf dem iPhone
        registerPlugin(VollversionPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}

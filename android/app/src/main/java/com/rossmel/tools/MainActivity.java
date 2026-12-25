package com.rossmel.tools;

import android.os.Bundle;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        registerPlugin(ShareTargetPlugin.class); // destino de «Compartir» de otras apps
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
    }
}

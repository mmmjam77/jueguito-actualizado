package com.juego.luz;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
public class MainActivity extends Activity {
  WebView w;
  protected void onCreate(Bundle b) {
    super.onCreate(b);
    w = new WebView(this);
    w.getSettings().setJavaScriptEnabled(true);
    w.getSettings().setDomStorageEnabled(true);
    w.getSettings().setAllowFileAccess(true);
    w.getSettings().setMediaPlaybackRequiresUserGesture(false);
    setContentView(w);
    w.setWebViewClient(new WebViewClient() {
      public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        if (!"app.local".equals(r.getUrl().getHost())) return null;
        String p = r.getUrl().getPath().substring(1);
        String mime = p.endsWith(".js") ? "text/javascript" : p.endsWith(".html") ? "text/html" : "model/gltf-binary";
        try { return new WebResourceResponse(mime, null, getAssets().open(p)); }
        catch (java.io.IOException e) { return null; }
      }
    });
    w.loadUrl("https://app.local/index.html");
  }
  public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) w.setSystemUiVisibility(5894); }
  protected void onPause() { super.onPause(); w.onPause(); }
  protected void onResume() { super.onResume(); w.onResume(); }
}

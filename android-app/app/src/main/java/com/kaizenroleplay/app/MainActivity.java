package com.kaizenroleplay.app;

import android.app.Activity;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.graphics.Color;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebResourceRequest;
import android.webkit.JavascriptInterface;
import android.webkit.CookieManager;
import android.content.Intent;
import android.net.Uri;

import java.net.DatagramPacket;
import java.net.DatagramSocket;
import java.net.InetAddress;
import java.net.SocketTimeoutException;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;

public class MainActivity extends Activity {

    private static final String HOME =
        "https://kaizenroleplayofficial.github.io/KaizenRolePlay/";
    private static final String SERVER_IP = "5.42.217.107";
    private static final int SERVER_PORT = 6313;

    private WebView webView;
    private final Handler mainHandler = new Handler(Looper.getMainLooper());
    private final ExecutorService queryExecutor = Executors.newSingleThreadExecutor();
    private ScheduledExecutorService statusScheduler;
    private volatile boolean pageReady = false;
    private volatile boolean destroyed = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        getWindow().setStatusBarColor(Color.rgb(13, 14, 16));
        getWindow().setNavigationBarColor(Color.BLACK);

        webView = new WebView(this);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setLoadWithOverviewMode(true);
        settings.setUseWideViewPort(true);
        settings.setLoadsImagesAutomatically(true);
        settings.setBlockNetworkImage(false);
        // Always request the latest website assets, including the CJ/Ryder hero image.
        settings.setCacheMode(WebSettings.LOAD_NO_CACHE);
        settings.setMediaPlaybackRequiresUserGesture(false);

        CookieManager cookieManager = CookieManager.getInstance();
        cookieManager.setAcceptCookie(true);
        cookieManager.setAcceptThirdPartyCookies(webView, true);

        webView.addJavascriptInterface(new KaizenAndroidBridge(), "KaizenAndroid");
        webView.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String host = uri.getHost();
                if (host != null &&
                    (host.equals("kaizenroleplayofficial.github.io") || host.endsWith(".supabase.co"))) {
                    return false;
                }
                if ("https".equals(uri.getScheme()) || "http".equals(uri.getScheme())) {
                    startActivity(new Intent(Intent.ACTION_VIEW, uri));
                    return true;
                }
                return true;
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                pageReady = true;
                view.evaluateJavascript(
                    "if(window.KaizenNativeStatus){window.KaizenNativeStatus.setNativeMode(true);}", null);
                startStatusPolling();
            }
        });
        webView.setWebChromeClient(new WebChromeClient());
        setContentView(webView);
        webView.loadUrl(HOME);
    }

    private void startStatusPolling() {
        if (statusScheduler != null || destroyed) return;
        statusScheduler = Executors.newSingleThreadScheduledExecutor();
        statusScheduler.scheduleAtFixedRate(() -> queryExecutor.execute(this::querySampServer),
            0, 45, TimeUnit.SECONDS);
    }

    private void querySampServer() {
        int players = -1;
        int maxPlayers = -1;
        boolean responded = false;
        DatagramSocket socket = null;
        try {
            byte[] ip = new byte[] {5, 42, (byte)217, 107};
            byte[] request = new byte[] {
                'S', 'A', 'M', 'P', ip[0], ip[1], ip[2], ip[3],
                (byte)(SERVER_PORT & 0xff), (byte)((SERVER_PORT >> 8) & 0xff), 'i'
            };
            socket = new DatagramSocket();
            socket.setSoTimeout(3500);
            InetAddress address = InetAddress.getByName(SERVER_IP);
            socket.send(new DatagramPacket(request, request.length, address, SERVER_PORT));

            byte[] buffer = new byte[2048];
            DatagramPacket response = new DatagramPacket(buffer, buffer.length);
            socket.receive(response);
            int len = response.getLength();
            int off = response.getOffset();
            byte[] data = response.getData();
            if (len >= 16 && data[off] == 'S' && data[off + 1] == 'A' &&
                data[off + 2] == 'M' && data[off + 3] == 'P' && data[off + 10] == 'i') {
                players = (data[off + 12] & 0xff) | ((data[off + 13] & 0xff) << 8);
                maxPlayers = (data[off + 14] & 0xff) | ((data[off + 15] & 0xff) << 8);
                responded = true;
            }
        } catch (SocketTimeoutException timeout) {
            // No UDP reply: do not invent a player count or claim the server is offline.
        } catch (Exception ignored) {
            // Network errors are reported as no response in the UI.
        } finally {
            if (socket != null) socket.close();
        }

        final int onlinePlayers = players;
        final int capacity = maxPlayers;
        final boolean hasReply = responded;
        if (!destroyed && pageReady) {
            mainHandler.post(() -> {
                if (webView == null || destroyed) return;
                String js = "if(window.KaizenNativeStatus){window.KaizenNativeStatus.update(" +
                    (hasReply ? onlinePlayers : -1) + "," + (hasReply ? capacity : -1) + ");}";
                webView.evaluateJavascript(js, null);
            });
        }
    }

    private class KaizenAndroidBridge {
        @JavascriptInterface
        public void requestServerStatus() {
            if (!destroyed) queryExecutor.execute(MainActivity.this::querySampServer);
        }
    }

    @Override
    public void onBackPressed() {
        if (webView != null && webView.canGoBack()) webView.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onDestroy() {
        destroyed = true;
        pageReady = false;
        if (statusScheduler != null) statusScheduler.shutdownNow();
        queryExecutor.shutdownNow();
        if (webView != null) {
            webView.removeJavascriptInterface("KaizenAndroid");
            webView.destroy();
            webView = null;
        }
        super.onDestroy();
    }
}

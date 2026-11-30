package com.harmonype.lab;

import android.app.*;
import android.os.*;
import android.graphics.Color;
import android.view.*;
import android.webkit.*;
import android.widget.*;
import java.io.*;
import java.util.*;
import java.util.concurrent.*;

public final class MainActivity extends Activity {
    private static final String ORIGIN="https://appassets.androidplatform.net/";
    private static final int BG=Color.rgb(17,24,39);
    private LabStore store;
    private WebView web;
    private TextView status;
    private Button update,menu;
    private LinearLayout panel;
    private volatile String serving=LabStore.EMBEDDED;
    private final ExecutorService executor=Executors.newSingleThreadExecutor();
    private boolean busy,closed;
    @Override public void onCreate(Bundle state){
        super.onCreate(state);store=new LabStore(this);store.cleanup();
        getWindow().setStatusBarColor(BG);getWindow().setNavigationBarColor(BG);
        LinearLayout root=new LinearLayout(this);root.setOrientation(LinearLayout.VERTICAL);root.setBackgroundColor(BG);
        if(Build.VERSION.SDK_INT>=23){root.setOnApplyWindowInsetsListener((v,in)->{v.setPadding(in.getSystemWindowInsetLeft(),in.getSystemWindowInsetTop(),in.getSystemWindowInsetRight(),in.getSystemWindowInsetBottom());return in.consumeSystemWindowInsets();});}
        panel=new LinearLayout(this);panel.setOrientation(LinearLayout.VERTICAL);panel.setPadding(dp(12),dp(4),dp(12),dp(4));
        LinearLayout bar=new LinearLayout(this);bar.setGravity(Gravity.CENTER_VERTICAL);
        status=new TextView(this);status.setTextColor(Color.rgb(203,213,225));status.setTextSize(12);status.setMaxLines(3);
        bar.addView(status,new LinearLayout.LayoutParams(0,-2,1f));
        update=new Button(this);update.setText("Atualizar");update.setAllCaps(false);update.setOnClickListener(v->check());
        menu=new Button(this);menu.setText("Opções");menu.setAllCaps(false);menu.setOnClickListener(v->options());
        bar.addView(update);bar.addView(menu);panel.addView(bar);root.addView(panel);
        createWeb();root.addView(web,new LinearLayout.LayoutParams(-1,0,1f));setContentView(root);
        load(store.active());
    }
    private int dp(int n){return Math.round(n*getResources().getDisplayMetrics().density);}
    private void createWeb(){
        web=new WebView(this);web.setBackgroundColor(BG);
        WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setAllowFileAccessFromFileURLs(false);s.setAllowUniversalAccessFromFileURLs(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);s.setJavaScriptCanOpenWindowsAutomatically(false);s.setSupportMultipleWindows(false);
        s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        if(Build.VERSION.SDK_INT>=24){ServiceWorkerController sw=ServiceWorkerController.getInstance();sw.getServiceWorkerWebSettings().setBlockNetworkLoads(true);sw.getServiceWorkerWebSettings().setAllowFileAccess(false);sw.getServiceWorkerWebSettings().setAllowContentAccess(false);sw.setServiceWorkerClient(new ServiceWorkerClient(){@Override public WebResourceResponse shouldInterceptRequest(WebResourceRequest request){return denied();}});}
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return true;}
            @Override public boolean shouldOverrideUrlLoading(WebView v,String url){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){
                if(!"GET".equals(r.getMethod()))return denied();return serve(r.getUrl().toString());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,String url){return serve(url);}
            @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){if(r.isForMainFrame())status.setText("Falha no LAB · use Opções para recuperação");}
            @Override public boolean onRenderProcessGone(WebView v,RenderProcessGoneDetail d){
                if(Build.VERSION.SDK_INT<26)return false;
                LinearLayout root=(LinearLayout)v.getParent();root.removeView(v);v.destroy();createWeb();root.addView(web,new LinearLayout.LayoutParams(-1,0,1f));load(LabStore.EMBEDDED);status.setText("Modo seguro · falha no renderizador");return true;
            }
        });
    }
    private static WebResourceResponse denied(){return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
    private WebResourceResponse serve(String url){
        if(!url.startsWith(ORIGIN))return denied();
        String name=url.substring(ORIGIN.length());if(!LabStore.safeName(name))return denied();
        String selected=serving;
        try{
            InputStream stream=LabStore.EMBEDDED.equals(selected)?getAssets().open(name):new FileInputStream(new File(store.directory(selected),name));
            String ext=name.substring(name.lastIndexOf('.')+1);
            String mime=ext.equals("html")?"text/html":ext.equals("js")?"application/javascript":ext.equals("css")?"text/css":ext.equals("json")?"application/json":ext.equals("svg")?"image/svg+xml":ext.equals("png")?"image/png":ext.equals("webp")?"image/webp":"font/woff2";
            Map<String,String> headers=new HashMap<>();headers.put("Cache-Control","no-store");headers.put("X-Content-Type-Options","nosniff");
            headers.put("Content-Security-Policy","default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'none'; worker-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
            return new WebResourceResponse(mime,ext.equals("png")||ext.equals("webp")||ext.equals("woff2")?null:"UTF-8",200,"OK",headers,stream);
        }catch(Exception e){return denied();}
    }
    private void load(String id){serving=id;web.stopLoading();web.loadUrl(ORIGIN+"index.html");status.setText("HOST 0.2.0 · "+store.info(id));}
    private void setBusy(boolean value,String text){busy=value;update.setEnabled(!value);menu.setEnabled(!value);status.setText(text);}
    private void post(Runnable action){runOnUiThread(()->{if(!closed)action.run();});}
    private void fail(Exception e){setBusy(false,"HOST 0.2.0 · "+store.info(serving));new AlertDialog.Builder(this).setTitle("Atualização não aplicada").setMessage(e.getMessage()==null?"Falha de rede ou pacote inválido.":e.getMessage()).setPositiveButton("OK",null).show();}
    private void check(){
        if(busy)return;setBusy(true,"Consultando GitHub…");
        executor.execute(()->{try{LabStore.Release r=store.latest();post(()->{
            setBusy(false,"HOST 0.2.0 · "+store.info(serving));
            if(r==null){new AlertDialog.Builder(this).setMessage("Nenhum pacote LAB compatível publicado.").setPositiveButton("OK",null).show();return;}
            if(LabStore.compare(r.version,store.version(store.active()))<0||r.id().equals(store.active())){new AlertDialog.Builder(this).setMessage("O laboratório já está atualizado.").setPositiveButton("OK",null).show();return;}
            new AlertDialog.Builder(this).setTitle("LAB "+r.version).setMessage("Revisão "+r.commit.substring(0,8)+"\n"+r.notes+"\n\nBaixar e ativar pacote do repositório HarmonyPE?").setNegativeButton("Cancelar",null).setPositiveButton("Atualizar",(d,w)->install(r)).show();
        });}catch(Exception e){post(()->fail(e));}});
    }
    private void install(LabStore.Release r){
        setBusy(true,"Baixando LAB…");
        executor.execute(()->{try{store.install(r,t->post(()->status.setText(t)));post(()->{setBusy(false,"Atualização concluída");load(store.active());});}catch(Exception e){post(()->fail(e));}});
    }
    private void options(){
        String[] labels={"Recarregar laboratório","Restaurar versão anterior · "+store.version(store.previous()),"Modo seguro · LAB embarcado","Ativar LAB embarcado"};
        new AlertDialog.Builder(this).setTitle("HarmonyPE · Laboratório").setItems(labels,(d,n)->{
            try{if(n==0)load(store.active());else if(n==1){store.rollback();load(store.active());}else if(n==2){load(LabStore.EMBEDDED);status.setText("Modo seguro · "+store.info(LabStore.EMBEDDED));}else{store.activate(LabStore.EMBEDDED);load(store.active());}}catch(Exception e){fail(e);}
        }).show();
    }
    @Override protected void onPause(){super.onPause();if(web!=null)web.onPause();}
    @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
    @Override protected void onDestroy(){closed=true;executor.shutdownNow();if(web!=null){web.destroy();web=null;}super.onDestroy();}
}

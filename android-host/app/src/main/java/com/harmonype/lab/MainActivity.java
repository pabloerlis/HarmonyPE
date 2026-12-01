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
    private ModelStore models;
    private OriginalEngineStore originals;
    private WebView web;
    private TextView status;
    private Button update,menu;
    private LinearLayout panel;
    private volatile String serving=LabStore.EMBEDDED;
    private final ExecutorService executor=Executors.newSingleThreadExecutor();
    private boolean busy,closed,feedbackDialog,midiPicking;
    private static final int MIDI_REQUEST=514, MIDI_MAX=4*1024*1024;
    private String feedbackToken;
    @Override public void onCreate(Bundle state){
        super.onCreate(state);store=new LabStore(this);store.cleanup();models=new ModelStore(this);originals=new OriginalEngineStore(this);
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
        web.setWebChromeClient(new WebChromeClient());
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){if(r.isForMainFrame()&&r.hasGesture())handleLocal(r.getUrl().toString());return true;}
            @Override public boolean shouldOverrideUrlLoading(WebView v,String url){if(Build.VERSION.SDK_INT<24)handleLocal(url);return true;}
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
            InputStream stream="model-catalog.js".equals(name)?new ByteArrayInputStream(models.script()):LabStore.EMBEDDED.equals(selected)?getAssets().open(name):new FileInputStream(new File(store.directory(selected),name));
            String ext=name.substring(name.lastIndexOf('.')+1);
            String mime=ext.equals("html")?"text/html":ext.equals("js")?"application/javascript":ext.equals("css")?"text/css":ext.equals("json")?"application/json":ext.equals("svg")?"image/svg+xml":ext.equals("png")?"image/png":ext.equals("webp")?"image/webp":"font/woff2";
            Map<String,String> headers=new HashMap<>();headers.put("Cache-Control","no-store");headers.put("X-Content-Type-Options","nosniff");
            headers.put("Content-Security-Policy","default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; media-src 'self'; connect-src 'none'; worker-src 'none'; frame-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
            return new WebResourceResponse(mime,ext.equals("png")||ext.equals("webp")||ext.equals("woff2")?null:"UTF-8",200,"OK",headers,stream);
        }catch(Exception e){return denied();}
    }
    private void load(String id){serving=id;web.stopLoading();web.loadUrl(ORIGIN+"index.html");status.setText("HOST 0.7.0-exp · "+store.info(id));}
    private void setBusy(boolean value,String text){busy=value;update.setEnabled(!value);menu.setEnabled(!value);status.setText(text);}
    private void post(Runnable action){runOnUiThread(()->{if(!closed)action.run();});}
    private void fail(Exception e){setBusy(false,"HOST 0.7.0-exp · "+store.info(serving));new AlertDialog.Builder(this).setTitle("Atualização não aplicada").setMessage(e.getMessage()==null?"Falha de rede ou pacote inválido.":e.getMessage()).setPositiveButton("OK",null).show();}
    private void check(){
        if(busy)return;setBusy(true,"Consultando GitHub…");
        executor.execute(()->{try{LabStore.Release r=store.latest();post(()->{
            setBusy(false,"HOST 0.7.0-exp · "+store.info(serving));
            if(r==null){new AlertDialog.Builder(this).setMessage("Nenhum pacote LAB compatível publicado.").setPositiveButton("OK",null).show();return;}
            if(LabStore.compare(r.version,store.version(store.active()))<0||r.id().equals(store.active())){new AlertDialog.Builder(this).setMessage("O laboratório já está atualizado.").setPositiveButton("OK",null).show();return;}
            new AlertDialog.Builder(this).setTitle("LAB "+r.version).setMessage("Revisão "+r.commit.substring(0,8)+"\n"+r.notes+"\n\nBaixar e ativar pacote do repositório HarmonyPE?").setNegativeButton("Cancelar",null).setPositiveButton("Atualizar",(d,w)->install(r)).show();
        });}catch(Exception e){post(()->fail(e));}});
    }
    private void install(LabStore.Release r){
        setBusy(true,"Baixando LAB…");
        executor.execute(()->{try{store.install(r,t->post(()->status.setText(t)));post(()->{setBusy(false,"Atualização concluída");load(store.active());});}catch(Exception e){post(()->fail(e));}});
    }
    private android.content.SharedPreferences receipts(){return getSharedPreferences("feedback-receipts",MODE_PRIVATE);}
    private boolean rememberReceipt(String id,int number){return receipts().edit().putInt(id,number).commit();}
    private void notifySent(String id,int number){
        web.evaluateJavascript("window.harmonyFeedbackSent&&window.harmonyFeedbackSent("+org.json.JSONObject.quote(id)+","+number+")",null);
    }
    private boolean handleLocal(String url){
        if((ORIGIN+"midi-open").equals(url)){openMidi();return true;}
        if((ORIGIN+"feedback-request").equals(url)){reviewFeedback();return true;}
        String prefix=ORIGIN+"feedback-track/";
        if(url.startsWith(prefix)){
            String path=url.substring(prefix.length());
            if(path.matches("[A-Za-z0-9-]{1,80}/[0-9]{1,9}")){
                String[] parts=path.split("/");
                trackFeedback(parts[0],Integer.parseInt(parts[1]));
            }
        }
        return true;
    }
    private void openMidi(){
        if(busy||feedbackDialog||midiPicking)return;
        try{
            android.content.Intent i=new android.content.Intent(android.content.Intent.ACTION_OPEN_DOCUMENT);
            i.addCategory(android.content.Intent.CATEGORY_OPENABLE);i.setType("*/*");
            i.addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION);
            midiPicking=true;startActivityForResult(i,MIDI_REQUEST);
        }catch(Exception e){midiPicking=false;new AlertDialog.Builder(this).setMessage("Seletor de arquivos indisponível.").setPositiveButton("OK",null).show();}
    }
    @Override protected void onActivityResult(int request,int result,android.content.Intent data){
        super.onActivityResult(request,result,data);if(request!=MIDI_REQUEST)return;midiPicking=false;
        if(result!=RESULT_OK||data==null||data.getData()==null||busy)return;
        final android.net.Uri uri=data.getData();final WebView target=web;final String revision=serving;
        setBusy(true,"Lendo MIDI local…");
        executor.execute(()->{try{
            String name="Música MIDI";try(android.database.Cursor c=getContentResolver().query(uri,new String[]{android.provider.OpenableColumns.DISPLAY_NAME},null,null,null)){if(c!=null&&c.moveToFirst()&&!c.isNull(0))name=c.getString(0);}catch(Exception ignored){}
            byte[] bytes;try(InputStream in=getContentResolver().openInputStream(uri);ByteArrayOutputStream out=new ByteArrayOutputStream()){
                if(in==null)throw new IOException("Arquivo indisponível.");byte[] buffer=new byte[16384];int n;
                while((n=in.read(buffer))!=-1){if(n==0)continue;if(out.size()+n>MIDI_MAX)throw new IOException("Limite: 4 MiB por MIDI.");out.write(buffer,0,n);}bytes=out.toByteArray();}
            if(bytes.length<14||bytes[0]!=77||bytes[1]!=84||bytes[2]!=104||bytes[3]!=100)throw new IOException("O arquivo não possui cabeçalho Standard MIDI.");
            final String encoded=android.util.Base64.encodeToString(bytes,android.util.Base64.NO_WRAP),fileName=name.length()>200?name.substring(0,200):name;
            post(()->{if(web!=target||!revision.equals(serving)){setBusy(false,"HOST 0.7.0-exp · "+store.info(serving));return;}
                web.evaluateJavascript("typeof window.harmonyMidiBegin==='function'?(window.harmonyMidiBegin("+org.json.JSONObject.quote(fileName)+"),true):false",ok->{if(!"true".equals(ok)){setBusy(false,"HOST 0.7.0-exp · "+store.info(serving));return;}sendMidiChunk(target,revision,encoded,0);});});
        }catch(Exception e){post(()->{setBusy(false,"HOST 0.7.0-exp · "+store.info(serving));new AlertDialog.Builder(this).setTitle("MIDI não importado").setMessage(e instanceof IOException?e.getMessage():"Falha de leitura local.").setPositiveButton("OK",null).show();});}});
    }
    private void sendMidiChunk(WebView target,String revision,String encoded,int offset){
        if(closed)return;if(web!=target||!revision.equals(serving)){setBusy(false,"HOST 0.7.0-exp · "+store.info(serving));return;}
        if(offset>=encoded.length()){target.evaluateJavascript("window.harmonyMidiEnd&&window.harmonyMidiEnd()",null);setBusy(false,"HOST 0.7.0-exp · "+store.info(serving));return;}
        int end=Math.min(encoded.length(),offset+24000);
        target.evaluateJavascript("typeof window.harmonyMidiChunk==='function'?(window.harmonyMidiChunk("+org.json.JSONObject.quote(encoded.substring(offset,end))+"),true):false",ok->{if("true".equals(ok))sendMidiChunk(target,revision,encoded,end);else setBusy(false,"Importação interrompida");});
    }
    private void openIssue(int number){
        try{startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,android.net.Uri.parse("https://github.com/pabloerlis/HarmonyPE/issues/"+number)));}catch(Exception ignored){}
    }
    private void trackFeedback(String id,int requested){
        if(busy||feedbackDialog)return;
        int number=receipts().getInt(id,requested);
        setBusy(true,"Consultando Issue…");
        final String token=feedbackToken;
        executor.execute(()->{try{
            org.json.JSONObject result=FeedbackClient.find(id,number,token);
            int realNumber=result.getInt("number");
            boolean recorded=rememberReceipt(id,realNumber);
            post(()->{
                setBusy(false,"HOST 0.7.0-exp · "+store.info(serving));
                web.evaluateJavascript("window.harmonyFeedbackTracked&&window.harmonyFeedbackTracked("+org.json.JSONObject.quote(id)+","+result.toString()+")",null);
                String state="open".equals(result.optString("state"))?"Aberta":"Encerrada";
                String reason=result.optString("reason");
                if("not_planned".equals(reason))state+=" · não planejada";
                else if("completed".equals(reason))state+=" · concluída no GitHub";
                String version=result.optString("fixedVersion"),milestone=result.optString("milestone");
                new AlertDialog.Builder(this).setTitle("Issue #"+realNumber)
                    .setMessage(state+"\nVersão indicada: "+(version.isEmpty()?"não registrada":version)+"\nMarco: "+(milestone.isEmpty()?"não definido":milestone)+(recorded?"":"\nNão foi possível gravar recibo nativo.")+"\nO encerramento da Issue não confirma o teste no aparelho.")
                    .setPositiveButton("OK",null).setNeutralButton("Abrir Issue",(d,k)->openIssue(realNumber)).show();
            });
        }catch(Exception e){post(()->{setBusy(false,"HOST 0.7.0-exp · "+store.info(serving));new AlertDialog.Builder(this).setTitle("Consulta não concluída").setMessage(e instanceof IOException?e.getMessage():"Falha de comunicação. O estado local foi mantido.").setPositiveButton("OK",null).show();});}});
    }
    private void reviewFeedback(){
        if(busy||feedbackDialog)return;
        feedbackDialog=true;
        web.evaluateJavascript("(function(){try{return JSON.stringify(window.harmonyFeedbackDraft())}catch(e){return null}})()",raw->{
            try{
                Object value=new org.json.JSONTokener(raw==null?"null":raw).nextValue();
                if(!(value instanceof String)||((String)value).length()>16000)throw new IOException("Abra o modo laboratório, selecione um elemento e escreva uma observação.");
                org.json.JSONObject draft=new org.json.JSONObject((String)value);
                if(draft.getInt("schema")!=1||!draft.getString("id").matches("[A-Za-z0-9-]{1,80}"))throw new IOException("Rascunho inválido.");
                org.json.JSONObject target=draft.getJSONObject("target");
                if(!target.getString("id").matches("[A-Za-z0-9.-]{1,100}"))throw new IOException("Componente inválido.");
                String category=draft.getString("category");
                if(!Arrays.asList("Melhoria","Bug","Aparência","Comportamento","Posição e dimensões","Harmonia e áudio").contains(category))throw new IOException("Categoria inválida.");
                String note=draft.getString("note").trim();if(note.isEmpty()||note.length()>3000)throw new IOException("Observação inválida.");
                draft.put("host","0.7.0-experimental").put("lab",store.info(serving));
                String title="["+category+"] "+target.getString("id");
                // All text sent is displayed in the native review. No token is ever passed to LAB.
                String json=draft.toString(2),body=note+"\n\nContexto HarmonyPE:\n\n````json\n"+json.replace("`","\\u0060")+"\n````\n\nID: "+draft.getString("id");
                String id=draft.getString("id");
                int known=receipts().getInt(id,0);
                if(known>0){feedbackDialog=false;notifySent(id,known);new AlertDialog.Builder(this).setTitle("Issue #"+known+" já registrada").setMessage("Este feedback possui um recibo local; não será publicado novamente.").setPositiveButton("OK",null).setNeutralButton("Abrir Issue",(di,n)->openIssue(known)).show();return;}
                AlertDialog dialog=new AlertDialog.Builder(this).setTitle("Revisar Issue pública")
                    .setMessage("O repositório é público. Revise antes de publicar. Não inclua dados privados ou credenciais.\n\n"+title+"\n\n"+body)
                    .setNegativeButton("Cancelar",null)
                    .setNeutralButton("Copiar JSON",(di,n)->{android.content.ClipboardManager cb=(android.content.ClipboardManager)getSystemService(CLIPBOARD_SERVICE);cb.setPrimaryClip(android.content.ClipData.newPlainText("HarmonyPE feedback",json));Toast.makeText(this,"JSON copiado",Toast.LENGTH_SHORT).show();})
                    .setPositiveButton("Continuar",(di,n)->authorizeFeedback(id,title,body)).create();
                dialog.setOnDismissListener(di->feedbackDialog=false);dialog.show();
            }catch(Exception e){feedbackDialog=false;new AlertDialog.Builder(this).setMessage(e.getMessage()==null?"Rascunho indisponível.":e.getMessage()).setPositiveButton("OK",null).show();}
        });
    }
    private void authorizeFeedback(String id,String title,String body){
        if(feedbackToken!=null){confirmFeedback(id,title,body,feedbackToken);return;}
        EditText input=new EditText(this);input.setSingleLine(true);input.setInputType(android.text.InputType.TYPE_CLASS_TEXT|android.text.InputType.TYPE_TEXT_VARIATION_PASSWORD);input.setHint("Token granular do GitHub");input.setSaveEnabled(false);if(Build.VERSION.SDK_INT>=26)input.setImportantForAutofill(View.IMPORTANT_FOR_AUTOFILL_NO);
        LinearLayout container=new LinearLayout(this);container.setOrientation(LinearLayout.VERTICAL);container.setPadding(dp(20),dp(8),dp(20),0);
        TextView info=new TextView(this);info.setText("Crie um token de acesso pessoal granular para o repositório HarmonyPE, com permissão Issues: Read and write. O token fica apenas na memória desta sessão; não é enviado ao laboratório.");
        container.addView(info);container.addView(input);
        AlertDialog dialog=new AlertDialog.Builder(this).setTitle("Autorizar GitHub").setView(container)
            .setNeutralButton("Criar token",(d,n)->{try{startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,android.net.Uri.parse("https://github.com/settings/personal-access-tokens/new")));}catch(Exception ignored){}})
            .setNegativeButton("Cancelar",null).setPositiveButton("Continuar",(d,n)->{String token=input.getText().toString().trim();input.setText("");if(!token.matches("[A-Za-z0-9_]{20,250}")){Toast.makeText(this,"Token inválido",Toast.LENGTH_LONG).show();return;}feedbackToken=token;confirmFeedback(id,title,body,token);}).create();
        dialog.getWindow();dialog.show();dialog.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
    }
    private void confirmFeedback(String id,String title,String body,String token){
        new AlertDialog.Builder(this).setTitle("Publicar no GitHub?").setMessage(title+"\n\nO conteúdo revisado será publicado como Issue pública.").setNegativeButton("Cancelar",null)
            .setPositiveButton("Publicar",(d,n)->{
                setBusy(true,"Enviando Issue…");
                executor.execute(()->{try{
                    int number=FeedbackClient.send(token,title,body);
                    boolean recorded=rememberReceipt(id,number);
                    post(()->{setBusy(false,"HOST 0.7.0-exp · "+store.info(serving));notifySent(id,number);
                        new AlertDialog.Builder(this).setTitle("Issue #"+number+" publicada").setMessage(recorded?"Feedback registrado no GitHub.":"Issue criada, mas o recibo nativo não pôde ser salvo. Anote o número.").setPositiveButton("OK",null).setNeutralButton("Abrir Issue",(di,k)->{try{startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,android.net.Uri.parse("https://github.com/pabloerlis/HarmonyPE/issues/"+number)));}catch(Exception ignored){}}).show();
                    });
                }catch(Exception e){post(()->{feedbackToken=null;setBusy(false,"HOST 0.7.0-exp · "+store.info(serving));new AlertDialog.Builder(this).setTitle("Envio não confirmado").setMessage("O rascunho foi preservado. Confira as Issues antes de reenviar para evitar duplicidade.\n\n"+(e instanceof IOException?e.getMessage():"Falha de comunicação.")).setPositiveButton("OK",null).show();});}});
            }).show();
    }
    private void modelOptions(){
      new AlertDialog.Builder(this).setTitle("Modelos opcionais").setItems(new String[]{"Baixar ou atualizar modelos","Remover todos os modelos"},(d,n)->{
        if(n==0)fetchModels();else new AlertDialog.Builder(this).setMessage("Remover modelos locais? As músicas serão preservadas.").setNegativeButton("Cancelar",null).setPositiveButton("Remover",(di,k)->{models.removeAll();load(serving);}).show();
      }).show();
    }
    private void fetchModels(){
      if(busy)return;setBusy(true,"Consultando catálogo…");executor.execute(()->{try{org.json.JSONArray rows=models.catalog();post(()->{
       setBusy(false,"HOST 0.7.0-exp · "+store.info(serving));String[] labels=new String[rows.length()];boolean[] sel=new boolean[rows.length()];
       for(int i=0;i<rows.length();i++){org.json.JSONObject r=rows.optJSONObject(i);boolean installed=models.installed(r.optString("id"));labels[i]=r.optString("name")+" · "+r.optInt("size")+" B"+(installed?" · instalado":"");sel[i]=!installed;}
       new AlertDialog.Builder(this).setTitle("Escolher modelos").setMultiChoiceItems(labels,sel,(d,n,c)->sel[n]=c).setNegativeButton("Cancelar",null).setPositiveButton("Baixar",(d,n)->installModels(rows,sel)).show();
      });}catch(Exception e){post(()->fail(e));}});
    }
    private void installModels(org.json.JSONArray rows,boolean[] sel){
      if(busy)return;setBusy(true,"Baixando modelos…");executor.execute(()->{try{for(int i=0;i<sel.length;i++)if(sel[i])models.install(rows.getJSONObject(i));post(()->{setBusy(false,"Modelos instalados");load(serving);});}catch(Exception e){post(()->{load(serving);fail(e);});}});
    }
    private static final String[] IDIOMS={"BachChorales","beatles","fauxbourdon","GreekConstantinidis","Hindemith","Impressionistic","Jazz","modalChorales","organum","WholeTone"};
    private void originalOptions(){
        if(busy)return;
        new AlertDialog.Builder(this).setTitle("Motores originais · experimental")
            .setItems(new String[]{"Instalar Jazzify original","Instalar CHAMELEON original","Executar Jazzify","Executar CHAMELEON"},(d,n)->{
                if(n<2){String engine=n==0?"jazzify":"chameleon";
                    new AlertDialog.Builder(this).setTitle("Baixar código original")
                    .setMessage("Os arquivos serão baixados dos autores na revisão fixa, verificados e armazenados localmente. Código Python e pickle são executáveis. Use apenas para estudo; o motor experimental não é isolado do processo do app.")
                    .setNegativeButton("Cancelar",null).setPositiveButton("Baixar",(di,k)->installOriginal(engine)).show();
                }else{
                    String engine=n==2?"jazzify":"chameleon";
                    String[] styles=n==2?new String[]{"swing","bossa"}:IDIOMS;
                    new AlertDialog.Builder(this).setTitle("Escolher estilo original").setItems(styles,(di,k)->originalInput(engine,styles[k])).show();
                }
            }).show();
    }
    private void installOriginal(String engine){
        if(busy)return;setBusy(true,"Baixando e verificando "+engine+"…");
        executor.execute(()->{try{
            String rev=originals.install(engine);
            post(()->{setBusy(false,"Motor instalado · "+engine);new AlertDialog.Builder(this).setMessage("Arquivos verificados na revisão "+rev+". A execução ainda precisa ser testada.").setPositiveButton("OK",null).show();});
        }catch(Exception e){post(()->originalError(e));}});
    }
    private void originalInput(String engine,String style){
        new AlertDialog.Builder(this).setTitle("Entrada do motor")
            .setItems(new String[]{"Música atual · 4/4","Diagnóstico com sequência de teste"},(d,n)->{
                if(n==1){executeOriginal(engine,style,"");return;}
                if(busy)return;
                web.evaluateJavascript("(function(){try{const p=window.harmonyGeometryProgressions(),seq=p.current,melody=p.melody,ss=HarmonySong.spans(seq);if(!seq.length||!melody.length)return null;const k=HarmonyOptimizer.detect(HarmonyOptimizer.histogram(ss,melody,0,ss[ss.length-1].end));if(!k)return null;return JSON.stringify({seq:seq.map(c=>({beats:c.beats,notes:c.notes})),melody:melody.map(n=>({midi:n.midi,start:n.start,duration:n.duration})),key:k.root,bpm:window.harmonyProgressionContext().bpm,meter:[4,4],importantStarts:ss.map(s=>s.start)});}catch(e){return null}})()",raw->{
                    try{Object value=new org.json.JSONTokener(raw==null?"null":raw).nextValue();if(!(value instanceof String)||((String)value).length()>2000000)throw new IOException("Carregue uma música com melodia e tonalidade detectável.");executeOriginal(engine,style,(String)value);}
                    catch(Exception e){originalError(e);}
                });
            }).show();
    }
    private void executeOriginal(String engine,String style,String song){
        if(busy)return;setBusy(true,"Executando "+engine+" original localmente…");
        executor.execute(()->{try{
            org.json.JSONObject r=originals.run(engine,style,song);
            org.json.JSONArray seq=r.getJSONArray("seq");
            StringBuilder b=new StringBuilder();
            b.append("Revisão: ").append(r.getString("revision")).append("\n").append(r.getString("scope")).append("\n").append("Tempo: ").append(r.getLong("elapsedMs")).append(" ms · ").append(seq.length()).append(" segmentos\n\n");
            for(int i=0;i<seq.length();i++){org.json.JSONObject c=seq.getJSONObject(i);b.append(i+1).append(". ").append(c.getJSONArray("notes")).append(" · ").append(c.getDouble("beats")).append(" tempos\n");}
            post(()->{setBusy(false,"Motor executado · "+engine);new AlertDialog.Builder(this).setTitle(engine+" · "+style).setMessage(b.toString()).setPositiveButton("OK",null).show();});
        }catch(Exception e){post(()->originalError(e));}});
    }
    private void originalError(Exception e){
        setBusy(false,"Motor original · falha");
        String msg=e.getMessage();if(msg==null)msg=e.getClass().getSimpleName();
        if(msg.length()>4000)msg=msg.substring(0,4000);
        new AlertDialog.Builder(this).setTitle("Execução não concluída").setMessage(msg+"\nA música não foi alterada.").setPositiveButton("OK",null).show();
    }
    private void options(){
        String[] labels={"Recarregar laboratório","Restaurar versão anterior · "+store.version(store.previous()),"Modo seguro · LAB embarcado","Ativar LAB embarcado","Esquecer token do GitHub","Modelos","Motores originais (experimental)"};
        new AlertDialog.Builder(this).setTitle("HarmonyPE · Laboratório").setItems(labels,(d,n)->{
            try{if(n==0)load(store.active());else if(n==1){store.rollback();load(store.active());}else if(n==2){load(LabStore.EMBEDDED);status.setText("Modo seguro · "+store.info(LabStore.EMBEDDED));}else if(n==3){store.activate(LabStore.EMBEDDED);load(store.active());}else if(n==5){modelOptions();}else if(n==6){originalOptions();}else{feedbackToken=null;Toast.makeText(this,"Token removido da sessão",Toast.LENGTH_SHORT).show();}}catch(Exception e){fail(e);}
        }).show();
    }
    @Override protected void onPause(){super.onPause();if(web!=null)web.onPause();}
    @Override protected void onResume(){super.onResume();if(web!=null)web.onResume();}
    @Override protected void onDestroy(){closed=true;feedbackToken=null;executor.shutdownNow();if(web!=null){web.destroy();web=null;}super.onDestroy();}
}

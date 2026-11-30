package com.harmonype.lab;

import android.content.Context;
import android.content.SharedPreferences;
import org.json.JSONArray;
import org.json.JSONObject;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;
import java.util.zip.*;
import javax.net.ssl.HttpsURLConnection;

final class LabStore {
    static final int HOST_PROTOCOL=3;
    static final String EMBEDDED="embedded";
    static final String EMBEDDED_VERSION="0.1.9";
    static final String REPO="pabloerlis/HarmonyPE";
    static final int MAX_ZIP=8*1024*1024, MAX_EXPANDED=16*1024*1024, MAX_FILES=128;
    static final Set<String> REQUIRED=new HashSet<>(Arrays.asList("index.html","lab.css","lab.js","harmonic-map.js","chord-audio.js"));
    private final File root;
    private final SharedPreferences prefs;
    interface Progress { void show(String text); }
    static final class Release {
        final String tag,version,commit,hash,notes; final int size;
        Release(String tag, JSONObject j) throws Exception {
            this.tag=tag; version=j.getString("version"); commit=j.getString("commit"); hash=j.getString("sha256"); size=j.getInt("size"); notes=j.optString("notes","");
            if(!validVersion(version)||!commit.matches("[a-f0-9]{40}")||!hash.matches("[a-f0-9]{64}")||size<=0||size>MAX_ZIP||j.getInt("minHost")>HOST_PROTOCOL||j.getInt("minHost")<1||j.getInt("schema")!=1||!tag.startsWith("lab-v"+version+"-"))throw new IOException("Manifesto incompatível ou inválido");
        }
        String id(){return version+"-"+hash;}
    }
    LabStore(Context c){root=new File(c.getFilesDir(),"lab-bundles");prefs=c.getSharedPreferences("lab-store",0);root.mkdirs();}
    static boolean validVersion(String s){return s!=null&&s.matches("[0-9]{1,5}\\.[0-9]{1,5}\\.[0-9]{1,5}");}
    static int compare(String a,String b){String[] x=a.split("\\."),y=b.split("\\.");for(int i=0;i<3;i++){int r=Integer.compare(Integer.parseInt(x[i]),Integer.parseInt(y[i]));if(r!=0)return r;}return 0;}
    private boolean validId(String s){return s!=null&&s.matches("[0-9]{1,5}\\.[0-9]{1,5}\\.[0-9]{1,5}-[a-f0-9]{64}");}
    File directory(String id){return validId(id)?new File(root,id):null;}
    String active(){String id=prefs.getString("active",EMBEDDED);return usable(id)?id:EMBEDDED;}
    String previous(){String id=prefs.getString("previous",EMBEDDED);return usable(id)?id:EMBEDDED;}
    private boolean usable(String id){if(EMBEDDED.equals(id))return true;File dir=directory(id);if(dir==null||!new File(dir,".complete").isFile())return false;for(String f:REQUIRED)if(!new File(dir,f).isFile())return false;return true;}
    String version(String id){return validId(id)?id.substring(0,id.indexOf('-')):EMBEDDED_VERSION;}
    String info(String id){if(EMBEDDED.equals(id))return "LAB "+EMBEDDED_VERSION+" · embarcado";try{JSONObject j=new JSONObject(new String(readFile(new File(directory(id),".complete"),8192),StandardCharsets.UTF_8));return "LAB "+version(id)+" · "+j.getString("commit").substring(0,8);}catch(Exception e){return "LAB "+version(id)+" · local";}}
    synchronized void activate(String id)throws IOException {if(!usable(id))throw new IOException("Pacote local indisponível");String old=active();if(old.equals(id))return;if(!prefs.edit().putString("previous",old).putString("active",id).commit())throw new IOException("Não foi possível salvar a versão ativa");}
    synchronized void rollback()throws IOException {activate(previous());}
    synchronized void cleanup(){String a=active(),b=previous();File[] files=root.listFiles();if(files!=null)for(File f:files)if(!f.getName().equals(a)&&!f.getName().equals(b))delete(f);}
    private static void delete(File f){if(f.isDirectory()){File[] a=f.listFiles();if(a!=null)for(File v:a)delete(v);}f.delete();}
    private static byte[] readFile(File f,int limit)throws IOException{try(InputStream in=new FileInputStream(f)){return read(in,limit,null,-1);}}
    private static byte[] read(InputStream in,int limit,Progress progress,int expected)throws IOException{
        ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buffer=new byte[16384];int n,last=-1;
        while((n=in.read(buffer))!=-1){if(n==0)continue;if(out.size()>limit-n)throw new IOException("Limite de tamanho excedido");out.write(buffer,0,n);if(progress!=null&&expected>0){int pct=Math.min(100,out.size()*100/expected);if(pct/5!=last){last=pct/5;progress.show("Baixando LAB · "+pct+"%");}}}return out.toByteArray();
    }
    private static boolean allowed(URL u){String host=u.getHost();return "https".equals(u.getProtocol())&&u.getUserInfo()==null&&(u.getPort()==-1||u.getPort()==443)&&("api.github.com".equals(host)||"github.com".equals(host)||"release-assets.githubusercontent.com".equals(host)||"objects.githubusercontent.com".equals(host));}
    private static byte[] download(String address,int limit,Progress progress,int expected)throws Exception {
        URL url=new URL(address);
        for(int redirects=0;redirects<=5;redirects++){
            if(!allowed(url))throw new IOException("Origem não autorizada");
            HttpsURLConnection conn=(HttpsURLConnection)url.openConnection();
            conn.setInstanceFollowRedirects(false);conn.setConnectTimeout(15000);conn.setReadTimeout(30000);conn.setRequestProperty("User-Agent","HarmonyPE-Lab/0.4.0");conn.setRequestProperty("Accept","application/octet-stream, application/vnd.github+json");
            try{
                int code=conn.getResponseCode();
                if(code==301||code==302||code==303||code==307||code==308){String next=conn.getHeaderField("Location");if(next==null)throw new IOException("Redirecionamento inválido");url=new URL(url,next);continue;}
                if(code!=200)throw new IOException("GitHub HTTP "+code);
                if(conn.getContentLength()>limit)throw new IOException("Arquivo grande demais");
                try(InputStream in=conn.getInputStream()){return read(in,limit,progress,expected);}
            }finally{conn.disconnect();}
        }throw new IOException("Redirecionamentos em excesso");
    }
    private static String asset(String tag,String name){return "https://github.com/"+REPO+"/releases/download/"+tag+"/"+name;}
    Release latest()throws Exception{
        JSONArray releases=new JSONArray(new String(download("https://api.github.com/repos/"+REPO+"/releases?per_page=30",2*1024*1024,null,-1),StandardCharsets.UTF_8));
        Release best=null;
        for(int i=0;i<releases.length();i++){
            JSONObject r=releases.getJSONObject(i);String tag=r.optString("tag_name");
            if(r.optBoolean("draft")||!tag.matches("lab-v[0-9]{1,5}\\.[0-9]{1,5}\\.[0-9]{1,5}-[0-9]{1,20}"))continue;
            // Require both published assets; releases are not selected until complete.
            JSONArray assets=r.optJSONArray("assets");boolean m=false,z=false;
            if(assets!=null)for(int k=0;k<assets.length();k++){JSONObject a=assets.getJSONObject(k);if(!"uploaded".equals(a.optString("state")))continue;String n=a.optString("name");m|="manifest.json".equals(n);z|="lab.zip".equals(n);}
            if(!m||!z)continue;
            String ver=tag.substring(5,tag.lastIndexOf('-'));
            if(best!=null&&compare(ver,best.version)<=0)continue;
            JSONObject j=new JSONObject(new String(download(asset(tag,"manifest.json"),8192,null,-1),StandardCharsets.UTF_8));
            if(j.optInt("minHost",Integer.MAX_VALUE)>HOST_PROTOCOL)continue;
            best=new Release(tag,j);
        }
        return best;
    }
    static String sha256(byte[] b)throws Exception{byte[] digest=MessageDigest.getInstance("SHA-256").digest(b);StringBuilder s=new StringBuilder();for(byte x:digest)s.append(String.format(Locale.ROOT,"%02x",x&255));return s.toString();}
    static boolean safeName(String name){return name!=null&&name.length()<=100&&name.matches("[A-Za-z0-9_-]+\\.(html|css|js|json|svg|png|webp|woff2)");}
    synchronized void install(Release r,Progress progress)throws Exception{
        if(usable(r.id())){activate(r.id());return;}
        byte[] zip=download(asset(r.tag,"lab.zip"),MAX_ZIP,progress,r.size);
        if(zip.length!=r.size||!sha256(zip).equals(r.hash))throw new IOException("Integridade SHA-256 inválida");
        progress.show("Validando pacote…");
        File stage=new File(root,"stage-"+UUID.randomUUID());if(!stage.mkdir())throw new IOException("Falha no armazenamento");
        File dest=directory(r.id());
        try{
            Set<String> seen=new HashSet<>();int total=0;
            try(ZipInputStream in=new ZipInputStream(new ByteArrayInputStream(zip))){
                ZipEntry e;byte[] buf=new byte[16384];
                while((e=in.getNextEntry())!=null){
                    String name=e.getName();
                    if(e.isDirectory()||!safeName(name)||!seen.add(name)||seen.size()>MAX_FILES)throw new IOException("Entrada ZIP não permitida");
                    try(FileOutputStream out=new FileOutputStream(new File(stage,name))){int n;while((n=in.read(buf))!=-1){if(n==0)continue;total+=n;if(total>MAX_EXPANDED)throw new IOException("Pacote expandido grande demais");out.write(buf,0,n);}out.getFD().sync();}
                    in.closeEntry();
                }
            }
            if(!seen.containsAll(REQUIRED))throw new IOException("Arquivos essenciais ausentes");
            JSONObject meta=new JSONObject().put("commit",r.commit).put("sha256",r.hash).put("version",r.version);
            try(FileOutputStream out=new FileOutputStream(new File(stage,".complete"))){out.write(meta.toString().getBytes(StandardCharsets.UTF_8));out.getFD().sync();}
            if(dest.exists())delete(dest);
            if(!stage.renameTo(dest))throw new IOException("Falha ao ativar diretório");
            activate(r.id());
        }finally{delete(stage);}
    }
}

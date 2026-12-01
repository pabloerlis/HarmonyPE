package com.harmonype.lab;
import android.content.Context;
import android.util.AtomicFile;
import android.util.Base64;
import org.json.*;
import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.*;
import javax.net.ssl.HttpsURLConnection;
final class ModelStore {
 private static final int LIMIT=512*1024;
 private final File root;
 ModelStore(Context c){root=new File(c.getFilesDir(),"harmony-models");root.mkdirs();}
 private static boolean id(String s){return s!=null&&s.matches("[a-z0-9-]{1,50}");}
 private static byte[] read(InputStream in,int limit)throws IOException{ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] b=new byte[8192];int n;while((n=in.read(b))!=-1){if(n>0){if(out.size()>limit-n)throw new IOException("Limite de tamanho excedido");out.write(b,0,n);}}return out.toByteArray();}
 private static JSONObject json(byte[] b)throws JSONException{return new JSONObject(new String(b,StandardCharsets.UTF_8));}
 private static byte[] contents(String path)throws Exception{
  if(!path.matches("models/(catalog\\.json|packs/[a-z0-9-]{1,50}\\.json)"))throw new IOException("Caminho inválido");
  HttpsURLConnection c=(HttpsURLConnection)new URL("https://api.github.com/repos/"+LabStore.REPO+"/contents/"+path+"?ref=main").openConnection();
  c.setInstanceFollowRedirects(false);c.setConnectTimeout(15000);c.setReadTimeout(30000);c.setRequestProperty("Accept","application/vnd.github+json");c.setRequestProperty("User-Agent","HarmonyPE-ModelStore");
  try{int status=c.getResponseCode();if(status!=200)throw new IOException("GitHub HTTP "+status);byte[] raw;try(InputStream in=c.getInputStream()){raw=read(in,2*LIMIT);}JSONObject obj=json(raw);int size=obj.getInt("size");if(size<1||size>LIMIT||!"base64".equals(obj.getString("encoding")))throw new IOException("Formato inválido");byte[] b=Base64.decode(obj.getString("content"),Base64.DEFAULT);if(b.length!=size)throw new IOException("Tamanho incorreto");return b;}finally{c.disconnect();}
 }
 JSONArray catalog()throws Exception{JSONObject c=json(contents("models/catalog.json"));if(c.getInt("schema")!=1)throw new IOException("Catálogo incompatível");JSONArray a=c.getJSONArray("packs");if(a.length()>32)throw new IOException("Catálogo grande demais");Set<String> ids=new HashSet<>();for(int i=0;i<a.length();i++){JSONObject p=a.getJSONObject(i);String k=p.getString("id");if(!id(k)||!ids.add(k)||!p.getString("sha256").matches("[a-f0-9]{64}")||p.getInt("size")<1||p.getInt("size")>LIMIT)throw new IOException("Catálogo inválido");}return a;}
 private AtomicFile file(String k){if(!id(k))throw new IllegalArgumentException("ID inválido");return new AtomicFile(new File(root,k+".json"));}
 synchronized boolean installed(String k){return id(k)&&file(k).getBaseFile().isFile();}
 synchronized void install(JSONObject p)throws Exception{String k=p.getString("id");if(!id(k))throw new IOException("ID inválido");byte[] b=contents("models/packs/"+k+".json");if(b.length!=p.getInt("size")||!LabStore.sha256(b).equals(p.getString("sha256")))throw new IOException("Integridade inválida");JSONObject v=json(b);if(v.getInt("schema")!=1||!k.equals(v.getString("id"))||v.getJSONArray("profiles").length()>40)throw new IOException("Pacote incompatível");AtomicFile f=file(k);FileOutputStream out=f.startWrite();try{out.write(b);f.finishWrite(out);}catch(Exception e){f.failWrite(out);throw e;}}
 synchronized void removeAll(){File[] fs=root.listFiles();if(fs!=null)for(File f:fs)if(f.getName().endsWith(".json")&&id(f.getName().substring(0,f.getName().length()-5)))file(f.getName().substring(0,f.getName().length()-5)).delete();}
 synchronized byte[] script(){JSONArray a=new JSONArray();File[] fs=root.listFiles();if(fs!=null){Arrays.sort(fs,Comparator.comparing(File::getName));for(File f:fs){String n=f.getName();if(!n.endsWith(".json")||a.length()>=32)continue;String k=n.substring(0,n.length()-5);if(!id(k))continue;try(FileInputStream in=file(k).openRead()){JSONObject p=json(read(in,LIMIT));if(p.getInt("schema")==1&&k.equals(p.getString("id")))a.put(p);}catch(Exception ignored){}}}return ("window.HarmonyModelPacks=JSON.parse("+JSONObject.quote(a.toString()).replace("\u2028","\\u2028").replace("\u2029","\\u2029")+");").getBytes(StandardCharsets.UTF_8);}
}

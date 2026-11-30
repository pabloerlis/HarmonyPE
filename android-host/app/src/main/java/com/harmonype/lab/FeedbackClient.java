package com.harmonype.lab;

import org.json.JSONObject;
import org.json.JSONArray;
import java.net.URLEncoder;
import java.util.regex.Pattern;
import java.io.*;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import javax.net.ssl.HttpsURLConnection;

final class FeedbackClient {
    static final String ENDPOINT="https://api.github.com/repos/pabloerlis/HarmonyPE/issues";
    static int send(String token,String title,String body)throws Exception{
        if(token==null||!token.matches("[A-Za-z0-9_]{20,250}"))throw new IOException("Token inválido. Use um token granular do GitHub.");
        HttpsURLConnection c=(HttpsURLConnection)new URL(ENDPOINT).openConnection();
        c.setInstanceFollowRedirects(false);c.setConnectTimeout(15000);c.setReadTimeout(25000);
        c.setRequestMethod("POST");c.setRequestProperty("Authorization","Bearer "+token);
        c.setRequestProperty("User-Agent","HarmonyPE-Host/0.4.0");
        c.setRequestProperty("Accept","application/vnd.github+json");c.setRequestProperty("Content-Type","application/json; charset=utf-8");
        c.setRequestProperty("X-GitHub-Api-Version","2022-11-28");
        c.setDoOutput(true);
        byte[] bytes=new JSONObject().put("title",title).put("body",body).toString().getBytes(StandardCharsets.UTF_8);
        if(bytes.length>50000)throw new IOException("Feedback excede o limite.");
        c.setFixedLengthStreamingMode(bytes.length);
        try{
            try(OutputStream out=c.getOutputStream()){out.write(bytes);}
            int code=c.getResponseCode();
            if(code!=201){
                if(code==401||code==403||code==404)throw new IOException("GitHub recusou a autorização ("+code+"). Verifique o acesso ao HarmonyPE e Issues: Read and write.");
                throw new IOException("GitHub HTTP "+code+". Confira as Issues antes de tentar novamente.");
            }
            try(InputStream in=c.getInputStream()){
                ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buf=new byte[4096];int n;
                while((n=in.read(buf))!=-1){if(out.size()+n>65536)throw new IOException("Resposta grande demais; confira as Issues.");out.write(buf,0,n);}
                int number=new JSONObject(new String(out.toByteArray(),StandardCharsets.UTF_8)).getInt("number");
                if(number<=0)throw new IOException("Confirmação inválida; confira as Issues.");
                return number;
            }
        }finally{c.disconnect();}
    }
    private static JSONObject get(String endpoint,String token)throws Exception{
        HttpsURLConnection c=(HttpsURLConnection)new URL(endpoint).openConnection();
        c.setInstanceFollowRedirects(false);c.setConnectTimeout(15000);c.setReadTimeout(25000);
        c.setRequestMethod("GET");c.setRequestProperty("User-Agent","HarmonyPE-Host/0.4.0");
        c.setRequestProperty("Accept","application/vnd.github+json");c.setRequestProperty("X-GitHub-Api-Version","2022-11-28");
        if(token!=null&&token.matches("[A-Za-z0-9_]{20,250}"))c.setRequestProperty("Authorization","Bearer "+token);
        try{
            int code=c.getResponseCode();
            if(code!=200)throw new IOException("Consulta GitHub HTTP "+code+". O estado local foi mantido.");
            try(InputStream in=c.getInputStream()){
                ByteArrayOutputStream out=new ByteArrayOutputStream();byte[] buf=new byte[8192];int n;
                while((n=in.read(buf))!=-1){if(out.size()+n>2*1024*1024)throw new IOException("Resposta grande demais.");out.write(buf,0,n);}
                return new JSONObject(new String(out.toByteArray(),StandardCharsets.UTF_8));
            }
        }finally{c.disconnect();}
    }
    private static boolean matches(JSONObject issue,String id){
        if(issue.has("pull_request"))return false;
        String body=issue.optString("body","");
        // The original host appended the stable feedback ID as the final line.
        return body.trim().endsWith("\nID: "+id);
    }
    static JSONObject find(String id,int number,String token)throws Exception{
        if(id==null||!id.matches("[A-Za-z0-9-]{1,80}")||number<0)throw new IOException("Identificador inválido.");
        JSONObject issue;
        if(number>0){
            issue=get(ENDPOINT+"/"+number,token);
            if(!matches(issue,id)||issue.optInt("number")!=number)throw new IOException("A Issue não corresponde ao registro local.");
        }else{
            String query=URLEncoder.encode("repo:pabloerlis/HarmonyPE is:issue in:body \""+id+"\"","UTF-8");
            JSONObject result=get("https://api.github.com/search/issues?q="+query+"&per_page=30",token);
            JSONArray found=result.getJSONArray("items");int match=0;
            for(int i=0;i<found.length();i++){JSONObject candidate=found.getJSONObject(i);if(matches(candidate,id)){if(match!=0)throw new IOException("Mais de uma Issue corresponde ao ID; confira manualmente no GitHub.");match=candidate.getInt("number");}}
            if(match<=0)throw new IOException("Issue não localizada. A busca pode demorar a indexar; não é seguro concluir que ela não existe.");
            issue=get(ENDPOINT+"/"+match,token);
            if(!matches(issue,id)||issue.optInt("number")!=match)throw new IOException("A Issue não corresponde ao registro local.");
        }
        int n=issue.getInt("number");String state=issue.optString("state");
        if(n<=0||(!"open".equals(state)&&!"closed".equals(state)))throw new IOException("Resposta inválida.");
        JSONArray labels=new JSONArray();String fixedVersion="";
        JSONArray source=issue.optJSONArray("labels");
        if(source!=null)for(int i=0;i<source.length()&&i<50;i++){
            String label=source.getJSONObject(i).optString("name","");
            if(label.length()>100)label=label.substring(0,100);
            labels.put(label);
            if(label.matches("fixed-in:lab-v[0-9]{1,5}\\.[0-9]{1,5}\\.[0-9]{1,5}"))fixedVersion=label.substring("fixed-in:lab-v".length());
        }
        JSONObject milestone=issue.optJSONObject("milestone");
        String milestoneTitle=milestone==null?"":milestone.optString("title","");
        if(milestoneTitle.length()>150)milestoneTitle=milestoneTitle.substring(0,150);
        String reason=issue.optString("state_reason","");
        if(!"completed".equals(reason)&&!"not_planned".equals(reason)&&!"reopened".equals(reason))reason="";
        return new JSONObject().put("number",n).put("state",state).put("reason",reason).put("labels",labels).put("milestone",milestoneTitle).put("fixedVersion",fixedVersion).put("updatedAt",issue.optString("updated_at",""));
    }
}

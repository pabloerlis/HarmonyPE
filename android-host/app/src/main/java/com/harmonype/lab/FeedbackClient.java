package com.harmonype.lab;

import org.json.JSONObject;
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
        c.setRequestProperty("User-Agent","HarmonyPE-Host/0.3.0");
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
}

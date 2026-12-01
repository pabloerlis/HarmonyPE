package com.harmonype.lab;

import android.content.Context;
import com.chaquo.python.Python;
import com.chaquo.python.PyObject;
import com.chaquo.python.android.AndroidPlatform;
import org.json.JSONObject;

/** Calls the original Python adapters, never the heuristic JS packs. */
final class OriginalEngineStore {
    private final Context context;
    OriginalEngineStore(Context context) { this.context = context.getApplicationContext(); }
    private synchronized PyObject bridge() {
        if (!Python.isStarted()) Python.start(new AndroidPlatform(context));
        return Python.getInstance().getModule("android_originals");
    }
    String install(String engine) {
        return bridge().callAttr("install",context.getFilesDir().getAbsolutePath(),engine).toString();
    }
    JSONObject run(String engine,String style,String song) throws Exception {
        return new JSONObject(bridge().callAttr("run",context.getFilesDir().getAbsolutePath(),engine,style,song).toString());
    }
}

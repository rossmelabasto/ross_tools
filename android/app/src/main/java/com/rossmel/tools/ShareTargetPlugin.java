package com.rossmel.tools;

import android.util.Log;

import android.content.ClipData;
import android.content.ContentResolver;
import android.content.Intent;
import android.database.Cursor;
import android.net.Uri;
import android.provider.OpenableColumns;
import androidx.core.content.IntentCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

/**
 * «Destino de compartir»: cuando otra app (galería, WhatsApp, Archivos…) comparte un PDF, imagen o documento con
 * Rossmel's Tools, Android entrega un Intent ACTION_SEND con URIs content://. Aquí se copian a la caché de la app
 * (la web no puede leer content:// directamente) y se avisa a la web con el evento «shared».
 * La web los recoge con fetch(convertFileSrc(ruta)) y los deja en la bandeja de entrada de la portada.
 */
@CapacitorPlugin(name = "ShareTarget")
public class ShareTargetPlugin extends Plugin {
    private static final int MAX_FILES = 20;

    @Override
    public void load() {
        // Arranque en frío: la app se abrió desde «Compartir»
        handle(getActivity().getIntent());
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        // La app ya estaba abierta (launchMode singleTask): llega un Intent nuevo
        super.handleOnNewIntent(intent);
        handle(intent);
    }

    private void handle(Intent intent) {
        if (intent == null) return;
        String action = intent.getAction();
        if (!Intent.ACTION_SEND.equals(action) && !Intent.ACTION_SEND_MULTIPLE.equals(action)) return;
        final List<Uri> uris = new ArrayList<>();
        if (Intent.ACTION_SEND.equals(action)) { // SEND trae un Uri; SEND_MULTIPLE, una lista
            Uri single = IntentCompat.getParcelableExtra(intent, Intent.EXTRA_STREAM, Uri.class);
            if (single != null) uris.add(single);
        } else {
            ArrayList<Uri> many = IntentCompat.getParcelableArrayListExtra(intent, Intent.EXTRA_STREAM, Uri.class);
            if (many != null) uris.addAll(many);
        }
        ClipData clip = intent.getClipData();
        if (uris.isEmpty() && clip != null) {
            for (int i = 0; i < clip.getItemCount(); i++) if (clip.getItemAt(i).getUri() != null) uris.add(clip.getItemAt(i).getUri());
        }
        // Se «consume» el Intent para no reprocesarlo al girar la pantalla o volver a la app
        intent.setAction(Intent.ACTION_MAIN);
        intent.removeExtra(Intent.EXTRA_STREAM);
        if (uris.isEmpty()) return;
        new Thread(() -> copyAndNotify(uris)).start();
    }

    private void copyAndNotify(List<Uri> uris) {
        try {
            File root = new File(getContext().getCacheDir(), "shared");
            deleteRecursive(root); // lo recibido antes ya se recogió o se descartó
            File dir = new File(root, String.valueOf(System.currentTimeMillis()));
            dir.mkdirs();
            ContentResolver cr = getContext().getContentResolver();
            JSArray files = new JSArray();
            int n = 0;
            for (Uri uri : uris) {
                if (n++ >= MAX_FILES) break;
                String name = displayName(cr, uri);
                File out = new File(dir, name);
                try (InputStream in = cr.openInputStream(uri); OutputStream os = new FileOutputStream(out)) {
                    if (in == null) continue;
                    byte[] buf = new byte[64 * 1024];
                    int r;
                    while ((r = in.read(buf)) > 0) os.write(buf, 0, r);
                } catch (Exception e) {
                    Log.w("ShareTarget", "no se pudo leer " + uri, e); // un archivo ilegible no corta los demás
                    out.delete();
                    continue;
                }
                JSObject f = new JSObject();
                f.put("name", name);
                f.put("type", cr.getType(uri) == null ? "" : cr.getType(uri));
                f.put("path", out.getAbsolutePath());
                files.put(f);
            }
            JSObject data = new JSObject();
            data.put("files", files);
            if (files.length() > 0) notifyListeners("shared", data, true); // retenido hasta que la web escuche
        } catch (Exception e) {
            Log.w("ShareTarget", "fallo al recibir archivos", e); // la app abre como siempre
        }
    }

    /** Nombre legible del archivo, sin rutas (evita escribir fuera de la carpeta destino) */
    private String displayName(ContentResolver cr, Uri uri) {
        String name = null;
        try (Cursor c = cr.query(uri, new String[] { OpenableColumns.DISPLAY_NAME }, null, null, null)) {
            if (c != null && c.moveToFirst()) name = c.getString(0);
        } catch (Exception ignored) { }
        if (name == null || name.isEmpty()) name = "archivo";
        name = name.replaceAll("[\\\\/:*?\"<>|]", "_");
        return name.equals(".") || name.equals("..") ? "archivo" : name;
    }

    private void deleteRecursive(File f) {
        if (f.isDirectory()) { File[] kids = f.listFiles(); if (kids != null) for (File k : kids) deleteRecursive(k); }
        f.delete();
    }
}

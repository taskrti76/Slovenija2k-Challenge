package io.github.taskrti76.dvatisocaki;

import android.Manifest;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.location.LocationManager;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;

/** The page's side of the widget (account.js, Nastavitve → Pripomoček): switch on with a widget key, switch off, status, add to the home screen. */
@CapacitorPlugin(name = "SummitWidget", permissions = {
  @Permission(alias = "location", strings = {Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}),
  @Permission(alias = "notifications", strings = {"android.permission.POST_NOTIFICATIONS"})
})
public class WidgetBridge extends Plugin {
  private JSObject state() {
    JSObject r = new JSObject();
    r.put("enabled", WidgetStore.on(getContext()));
    r.put("pending", WidgetStore.queue(getContext()).length());
    r.put("location", getPermissionState("location") == PermissionState.GRANTED);
    r.put("notifications", Build.VERSION.SDK_INT < 33 || getPermissionState("notifications") == PermissionState.GRANTED);
    AppWidgetManager m = AppWidgetManager.getInstance(getContext());
    r.put("placed", m.getAppWidgetIds(new ComponentName(getContext(), SummitWidget.class)).length + m.getAppWidgetIds(new ComponentName(getContext(), SummitWidgetSmall.class)).length);
    return r;
  }

  @PluginMethod public void status(PluginCall call) { call.resolve(state()); }

  /** Native level (the page forces an app update below 2) + exactly what the phone allows: precise / approximate location,
   *  location switched on, notifications. Samsung often grants only "approximate" - the GPS plugin then refuses. */
  static final int LEVEL = 2;
  @PluginMethod public void info(PluginCall call) {
    Context c = getContext(); JSObject r = new JSObject();
    r.put("level", LEVEL); r.put("sdk", Build.VERSION.SDK_INT); r.put("maker", Build.MANUFACTURER);
    r.put("fine", ContextCompat.checkSelfPermission(c, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED);
    r.put("coarse", ContextCompat.checkSelfPermission(c, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED);
    boolean on = true;
    try { LocationManager lm = (LocationManager) c.getSystemService(Context.LOCATION_SERVICE);
      on = Build.VERSION.SDK_INT >= 28 ? lm.isLocationEnabled() : lm.isProviderEnabled(LocationManager.GPS_PROVIDER) || lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER);
    } catch (Exception ignored) {}
    r.put("locOn", on);
    r.put("notifications", Build.VERSION.SDK_INT < 33 || ContextCompat.checkSelfPermission(c, "android.permission.POST_NOTIFICATIONS") == PackageManager.PERMISSION_GRANTED);
    call.resolve(r);
  }

  /** The app's page in the phone settings (permissions), or the location switch page. */
  @PluginMethod public void openSettings(PluginCall call) {
    Context c = getContext(); boolean loc = "location".equals(call.getString("what", "app"));
    Intent i = loc ? new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS) : new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + c.getPackageName()));
    i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
    try { c.startActivity(i); call.resolve(); } catch (Exception e) { call.reject(e.getMessage()); }
  }

  @PluginMethod public void enable(PluginCall call) {
    String key = call.getString("key"), url = call.getString("url"), api = call.getString("apikey");
    if (key == null || url == null || api == null) { call.reject("missing key / url / apikey"); return; }
    WidgetStore.sp(getContext()).edit().putString("key", key).putString("url", url).putString("apikey", api)
      .putString("lang", call.getString("lang", "sl")).putBoolean("enabled", true).remove("kind").apply();
    WidgetStore.idle(getContext());
    boolean loc = getPermissionState("location") == PermissionState.GRANTED;
    boolean not = Build.VERSION.SDK_INT < 33 || getPermissionState("notifications") == PermissionState.GRANTED;
    if (loc && not) { call.resolve(state()); return; }
    requestPermissionForAliases(Build.VERSION.SDK_INT >= 33 ? new String[]{"location", "notifications"} : new String[]{"location"}, call, "permsDone");
  }

  @PermissionCallback private void permsDone(PluginCall call) { call.resolve(state()); }

  @PluginMethod public void disable(PluginCall call) {
    String key = WidgetStore.sp(getContext()).getString("key", null);
    WidgetStore.sp(getContext()).edit().remove("key").putBoolean("enabled", false).putString("queue", "[]").apply();
    SummitWidget.updateAll(getContext());
    JSObject r = state(); r.put("key", key); call.resolve(r);
  }

  @PluginMethod public void pin(PluginCall call) {
    JSObject r = new JSObject(); boolean ok = false;
    try {
      AppWidgetManager m = AppWidgetManager.getInstance(getContext());
      if (Build.VERSION.SDK_INT >= 26 && m.isRequestPinAppWidgetSupported())
        ok = m.requestPinAppWidget(new ComponentName(getContext(), call.getBoolean("small", false) ? SummitWidgetSmall.class : SummitWidget.class), null, null);
    } catch (Exception ignored) {}
    r.put("ok", ok); call.resolve(r);
  }
}

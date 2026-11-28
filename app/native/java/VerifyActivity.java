package io.github.taskrti76.dvatisocaki;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.provider.Settings;
import android.location.LocationManager;
import android.content.pm.PackageManager;
import android.os.Build;
import android.os.Bundle;
import androidx.core.app.ActivityCompat;
import androidx.core.content.ContextCompat;

/**
 * Started by a tap on the widget. Invisible: checks the location permission (asks for it if needed), then starts
 * VerifyService (it gets the GPS fix as a foreground service, allowed because this tap made the app visible) and closes.
 */
public class VerifyActivity extends Activity {
  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    if (!WidgetStore.on(this)) {   // not set up: open the app (Nastavitve → Pripomoček)
      startActivity(new Intent(this, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK));
      finish(); return;
    }
    if (!locationOn()) {   // the phone's location switch is off: say so and open that page (the service would find nothing)
      WidgetStore.show(this, "far", WidgetStore.t(this, "Lokacija izklopljena", "Location is off"), WidgetStore.t(this, "Lokacija", "Location"),
        WidgetStore.t(this, "Vklopi lokacijo na telefonu", "Turn on location on the phone"), "");
      open(new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS)); return;
    }
    if (ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) != PackageManager.PERMISSION_GRANTED) {
      asked = true;
      ActivityCompat.requestPermissions(this, new String[]{Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION}, 1);
      return;
    }
    go();
  }
  private boolean asked;
  private boolean locationOn() {
    try { LocationManager lm = (LocationManager) getSystemService(LOCATION_SERVICE);
      return Build.VERSION.SDK_INT >= 28 ? lm.isLocationEnabled() : lm.isProviderEnabled(LocationManager.GPS_PROVIDER) || lm.isProviderEnabled(LocationManager.NETWORK_PROVIDER);
    } catch (Exception e) { return true; }
  }
  private void open(Intent i) { try { startActivity(i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception ignored) {} finish(); }
  @Override public void onRequestPermissionsResult(int code, String[] p, int[] r) {
    boolean fine = ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    boolean coarse = ContextCompat.checkSelfPermission(this, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
    if (fine) { go(); return; }
    // only "approximate" (Samsung's default choice) or refused for good (the dialog no longer appears): the app's page in the
    // phone settings, where "Use precise location" / "Allow only while using the app" can be switched on
    boolean forGood = !ActivityCompat.shouldShowRequestPermissionRationale(this, Manifest.permission.ACCESS_FINE_LOCATION);
    WidgetStore.show(this, "far", WidgetStore.t(this, coarse ? "Le približna lokacija" : "Ni dovoljenja", coarse ? "Approximate only" : "No permission"),
      WidgetStore.t(this, "Lokacija", "Location"),
      WidgetStore.t(this, coarse ? "Vklopi »Uporabi natančno lokacijo«" : "Dovoli lokacijo med uporabo", coarse ? "Turn on \"Use precise location\"" : "Allow location while in use"), "");
    if (coarse || forGood) open(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + getPackageName())));
    else finish();
  }
  private void go() {
    Intent i = new Intent(this, VerifyService.class);
    try { if (Build.VERSION.SDK_INT >= 26) startForegroundService(i); else startService(i); } catch (Exception ignored) {}
    finish();
    overridePendingTransition(0, 0);
  }
}

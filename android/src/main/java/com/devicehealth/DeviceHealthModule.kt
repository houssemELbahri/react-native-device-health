package com.devicehealth

import android.content.BroadcastReceiver
import android.content.ComponentCallbacks2
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.res.Configuration
import android.os.Build
import android.os.PowerManager
import android.os.StatFs
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.WritableMap
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

class DeviceHealthModule(reactContext: ReactApplicationContext) :
  NativeDeviceHealthSpec(reactContext) {

  private val powerManager =
    reactContext.getSystemService(Context.POWER_SERVICE) as PowerManager

  private val executor: ExecutorService = Executors.newSingleThreadExecutor()

  private var thermalListener: Any? = null

  private val powerSaveReceiver = object : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
      emitOnLowPowerModeChange(powerManager.isPowerSaveMode)
    }
  }

  private val memoryCallbacks = object : ComponentCallbacks2 {
    @Suppress("DEPRECATION")
    override fun onTrimMemory(level: Int) {
      when {
        level >= ComponentCallbacks2.TRIM_MEMORY_BACKGROUND ->
          emitOnMemoryWarning("critical")
        level == ComponentCallbacks2.TRIM_MEMORY_RUNNING_CRITICAL ->
          emitOnMemoryWarning("critical")
        level == ComponentCallbacks2.TRIM_MEMORY_RUNNING_LOW ->
          emitOnMemoryWarning("low")
      }
    }

    override fun onLowMemory() {
      emitOnMemoryWarning("critical")
    }

    override fun onConfigurationChanged(newConfig: Configuration) {}
  }

  init {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      val listener = PowerManager.OnThermalStatusChangedListener { status ->
        emitOnThermalChange(thermalName(status))
      }
      powerManager.addThermalStatusListener(listener)
      thermalListener = listener
    }

    val filter = IntentFilter(PowerManager.ACTION_POWER_SAVE_MODE_CHANGED)
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      reactContext.registerReceiver(
        powerSaveReceiver,
        filter,
        Context.RECEIVER_NOT_EXPORTED
      )
    } else {
      reactContext.registerReceiver(powerSaveReceiver, filter)
    }

    reactContext.applicationContext.registerComponentCallbacks(memoryCallbacks)
  }

  private fun thermalName(status: Int): String = when (status) {
    PowerManager.THERMAL_STATUS_NONE -> "nominal"
    PowerManager.THERMAL_STATUS_LIGHT,
    PowerManager.THERMAL_STATUS_MODERATE -> "fair"
    PowerManager.THERMAL_STATUS_SEVERE -> "serious"
    else -> "critical"
  }

  private fun readStorageInfo(): WritableMap {
    val stat = StatFs(reactApplicationContext.filesDir.path)
    return Arguments.createMap().apply {
      putDouble("free", stat.availableBytes.toDouble())
      putDouble("total", stat.totalBytes.toDouble())
    }
  }

  private fun readCacheSize(): Long =
    reactApplicationContext.cacheDir
      .walkTopDown()
      .filter { it.isFile }
      .sumOf { it.length() }

  override fun getThermalState(): String {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return "nominal"
    return thermalName(powerManager.currentThermalStatus)
  }

  override fun isLowPowerMode(): Boolean = powerManager.isPowerSaveMode

  override fun getStorageInfo(promise: Promise) {
    try {
      promise.resolve(readStorageInfo())
    } catch (e: Exception) {
      promise.reject("STORAGE_ERROR", e)
    }
  }

  override fun getCacheSize(promise: Promise) {
    executor.execute {
      try {
        promise.resolve(readCacheSize().toDouble())
      } catch (e: Exception) {
        promise.reject("CACHE_ERROR", e)
      }
    }
  }

  override fun clearCache(promise: Promise) {
    executor.execute {
      try {
        reactApplicationContext.cacheDir.listFiles()?.forEach { it.deleteRecursively() }
        promise.resolve(null)
      } catch (e: Exception) {
        promise.reject("CACHE_ERROR", e)
      }
    }
  }

  override fun getSnapshot(promise: Promise) {
    executor.execute {
      try {
        val snapshot = Arguments.createMap().apply {
          putString("thermal", getThermalState())
          putBoolean("lowPowerMode", powerManager.isPowerSaveMode)
          putMap("storage", readStorageInfo())
          putDouble("cacheSize", readCacheSize().toDouble())
        }
        promise.resolve(snapshot)
      } catch (e: Exception) {
        promise.reject("SNAPSHOT_ERROR", e)
      }
    }
  }

  override fun invalidate() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      (thermalListener as? PowerManager.OnThermalStatusChangedListener)?.let {
        powerManager.removeThermalStatusListener(it)
      }
    }
    reactApplicationContext.unregisterReceiver(powerSaveReceiver)
    reactApplicationContext.applicationContext.unregisterComponentCallbacks(memoryCallbacks)
    executor.shutdown()
    super.invalidate()
  }

  companion object {
    const val NAME = NativeDeviceHealthSpec.NAME
  }
}
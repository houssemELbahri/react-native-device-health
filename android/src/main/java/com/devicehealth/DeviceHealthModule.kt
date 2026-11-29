package com.devicehealth

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.os.Build
import android.os.PowerManager
import android.os.StatFs
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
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
  }

  private fun thermalName(status: Int): String = when (status) {
    PowerManager.THERMAL_STATUS_NONE -> "nominal"
    PowerManager.THERMAL_STATUS_LIGHT,
    PowerManager.THERMAL_STATUS_MODERATE -> "fair"
    PowerManager.THERMAL_STATUS_SEVERE -> "serious"
    else -> "critical"
  }

  override fun getThermalState(): String {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return "nominal"
    return thermalName(powerManager.currentThermalStatus)
  }

  override fun isLowPowerMode(): Boolean = powerManager.isPowerSaveMode

  override fun getStorageInfo(promise: Promise) {
    try {
      val stat = StatFs(reactApplicationContext.filesDir.path)
      val result = Arguments.createMap().apply {
        putDouble("free", stat.availableBytes.toDouble())
        putDouble("total", stat.totalBytes.toDouble())
      }
      promise.resolve(result)
    } catch (e: Exception) {
      promise.reject("STORAGE_ERROR", e)
    }
  }

  override fun getCacheSize(promise: Promise) {
    executor.execute {
      try {
        val total = reactApplicationContext.cacheDir
          .walkTopDown()
          .filter { it.isFile }
          .sumOf { it.length() }
        promise.resolve(total.toDouble())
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

  override fun invalidate() {
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
      (thermalListener as? PowerManager.OnThermalStatusChangedListener)?.let {
        powerManager.removeThermalStatusListener(it)
      }
    }
    reactApplicationContext.unregisterReceiver(powerSaveReceiver)
    executor.shutdown()
    super.invalidate()
  }

  companion object {
    const val NAME = NativeDeviceHealthSpec.NAME
  }
}
package com.devicehealth

import com.facebook.react.bridge.ReactApplicationContext

import android.content.Context
import android.os.Build
import android.os.PowerManager

class DeviceHealthModule(reactContext: ReactApplicationContext) :
  NativeDeviceHealthSpec(reactContext) {

  private val powerManager =
    reactContext.getSystemService(Context.POWER_SERVICE) as PowerManager

  override fun getThermalState(): String {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) return "nominal"
    return when (powerManager.currentThermalStatus) {
      PowerManager.THERMAL_STATUS_NONE -> "nominal"
      PowerManager.THERMAL_STATUS_LIGHT,
      PowerManager.THERMAL_STATUS_MODERATE -> "fair"
      PowerManager.THERMAL_STATUS_SEVERE -> "serious"
      else -> "critical"
    }
  }

  override fun isLowPowerMode(): Boolean = powerManager.isPowerSaveMode

  companion object {
    const val NAME = NativeDeviceHealthSpec.NAME
  }
}
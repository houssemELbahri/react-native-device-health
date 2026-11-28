#import "DeviceHealth.h"

@implementation DeviceHealth

- (NSString *)getThermalState {
  switch (NSProcessInfo.processInfo.thermalState) {
    case NSProcessInfoThermalStateNominal:  return @"nominal";
    case NSProcessInfoThermalStateFair:     return @"fair";
    case NSProcessInfoThermalStateSerious:  return @"serious";
    case NSProcessInfoThermalStateCritical: return @"critical";
  }
  return @"nominal";
}

- (NSNumber *)isLowPowerMode {
  return @(NSProcessInfo.processInfo.isLowPowerModeEnabled);
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
  return std::make_shared<facebook::react::NativeDeviceHealthSpecJSI>(params);
}

+ (NSString *)moduleName {
  return @"DeviceHealth";
}

@end
#import "DeviceHealth.h"

@implementation DeviceHealth

- (instancetype)init {
  if (self = [super init]) {
    NSNotificationCenter *center = [NSNotificationCenter defaultCenter];
    [center addObserver:self
               selector:@selector(thermalStateDidChange)
                   name:NSProcessInfoThermalStateDidChangeNotification
                 object:nil];
    [center addObserver:self
               selector:@selector(powerStateDidChange)
                   name:NSProcessInfoPowerStateDidChangeNotification
                 object:nil];
  }
  return self;
}

- (void)dealloc {
  [[NSNotificationCenter defaultCenter] removeObserver:self];
}

- (NSString *)currentThermalState {
  switch (NSProcessInfo.processInfo.thermalState) {
    case NSProcessInfoThermalStateNominal:  return @"nominal";
    case NSProcessInfoThermalStateFair:     return @"fair";
    case NSProcessInfoThermalStateSerious:  return @"serious";
    case NSProcessInfoThermalStateCritical: return @"critical";
  }
  return @"nominal";
}

- (void)thermalStateDidChange {
  [self emitOnThermalChange:[self currentThermalState]];
}

- (void)powerStateDidChange {
  [self emitOnLowPowerModeChange:NSProcessInfo.processInfo.isLowPowerModeEnabled];
}

- (NSString *)getThermalState {
  return [self currentThermalState];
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
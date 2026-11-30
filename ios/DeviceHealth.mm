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
    [center addObserver:self
               selector:@selector(memoryWarningReceived)
                   name:UIApplicationDidReceiveMemoryWarningNotification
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

- (void)memoryWarningReceived {
  [self emitOnMemoryWarning:@"critical"];
}

- (NSURL *)cacheDirectory {
  return [[NSFileManager defaultManager] URLsForDirectory:NSCachesDirectory
                                                inDomains:NSUserDomainMask].firstObject;
}

- (NSDictionary *)readStorageInfo:(NSError **)error {
  NSURL *home = [NSURL fileURLWithPath:NSHomeDirectory()];
  NSDictionary *values = [home resourceValuesForKeys:@[
    NSURLVolumeAvailableCapacityForImportantUsageKey,
    NSURLVolumeTotalCapacityKey
  ] error:error];
  if (values == nil) {
    return nil;
  }
  return @{
    @"free": values[NSURLVolumeAvailableCapacityForImportantUsageKey] ?: @0,
    @"total": values[NSURLVolumeTotalCapacityKey] ?: @0
  };
}

- (unsigned long long)readCacheSize {
  NSFileManager *fm = [NSFileManager defaultManager];
  NSDirectoryEnumerator *enumerator =
    [fm enumeratorAtURL:[self cacheDirectory]
      includingPropertiesForKeys:@[NSURLFileSizeKey, NSURLIsRegularFileKey]
                         options:0
                    errorHandler:nil];

  unsigned long long total = 0;
  for (NSURL *url in enumerator) {
    NSDictionary *values = [url resourceValuesForKeys:@[NSURLFileSizeKey, NSURLIsRegularFileKey]
                                                error:nil];
    if ([values[NSURLIsRegularFileKey] boolValue]) {
      total += [values[NSURLFileSizeKey] unsignedLongLongValue];
    }
  }
  return total;
}

- (NSString *)getThermalState {
  return [self currentThermalState];
}

- (NSNumber *)isLowPowerMode {
  return @(NSProcessInfo.processInfo.isLowPowerModeEnabled);
}

- (void)getStorageInfo:(RCTPromiseResolveBlock)resolve
                reject:(RCTPromiseRejectBlock)reject {
  NSError *error = nil;
  NSDictionary *info = [self readStorageInfo:&error];
  if (info == nil) {
    reject(@"STORAGE_ERROR", error.localizedDescription, error);
    return;
  }
  resolve(info);
}

- (void)getCacheSize:(RCTPromiseResolveBlock)resolve
              reject:(RCTPromiseRejectBlock)reject {
  dispatch_async(dispatch_get_global_queue(QOS_CLASS_UTILITY, 0), ^{
    resolve(@([self readCacheSize]));
  });
}

- (void)clearCache:(RCTPromiseResolveBlock)resolve
            reject:(RCTPromiseRejectBlock)reject {
  dispatch_async(dispatch_get_global_queue(QOS_CLASS_UTILITY, 0), ^{
    NSFileManager *fm = [NSFileManager defaultManager];
    NSError *error = nil;
    NSArray<NSURL *> *items = [fm contentsOfDirectoryAtURL:[self cacheDirectory]
                                includingPropertiesForKeys:nil
                                                   options:0
                                                     error:&error];
    if (items == nil) {
      reject(@"CACHE_ERROR", error.localizedDescription, error);
      return;
    }
    for (NSURL *item in items) {
      [fm removeItemAtURL:item error:nil];
    }
    resolve(nil);
  });
}

- (void)getSnapshot:(RCTPromiseResolveBlock)resolve
             reject:(RCTPromiseRejectBlock)reject {
  dispatch_async(dispatch_get_global_queue(QOS_CLASS_UTILITY, 0), ^{
    NSError *error = nil;
    NSDictionary *storage = [self readStorageInfo:&error];
    if (storage == nil) {
      reject(@"SNAPSHOT_ERROR", error.localizedDescription, error);
      return;
    }
    resolve(@{
      @"thermal": [self currentThermalState],
      @"lowPowerMode": @(NSProcessInfo.processInfo.isLowPowerModeEnabled),
      @"storage": storage,
      @"cacheSize": @([self readCacheSize])
    });
  });
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
  return std::make_shared<facebook::react::NativeDeviceHealthSpecJSI>(params);
}

+ (NSString *)moduleName {
  return @"DeviceHealth";
}

@end
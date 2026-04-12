// types/permission.ts

export type LocationPermissionStatus =
   | 'undetermined'  // never asked
   | 'granted'       // full access
   | 'denied'        // user said no once
   | 'blocked'       // permanently denied (must go to Settings)
   | 'checking';     // async check in flight

export interface PermissionState {
   locationStatus: LocationPermissionStatus;
   isChecking: boolean;
   requestPermission: () => Promise<void>;
   recheckPermission: () => Promise<void>;
}

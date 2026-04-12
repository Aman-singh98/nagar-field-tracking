export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface EmployeeLocation {
  employeeId: string;
  employeeName: string;
  latitude: number;
  longitude: number;
  accuracy?: number;
  updatedAt: string; // ISO 8601
}

export interface LocationsResponse {
  data: EmployeeLocation[];
}

export class HaversineUtil {
  private static readonly EARTH_RADIUS_METERS = 6371000;

  static calculate(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number,
  ): number {
    const dLat = this.toRadians(lat2 - lat1);
    const dLon = this.toRadians(lon2 - lon1);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRadians(lat1)) *
        Math.cos(this.toRadians(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return this.EARTH_RADIUS_METERS * c;
  }

  static isWithinRadius(
    userLat: number,
    userLon: number,
    targetLat: number,
    targetLon: number,
    radiusMeters: number,
  ): boolean {
    const distance = this.calculate(userLat, userLon, targetLat, targetLon);
    return distance <= radiusMeters;
  }

  private static toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}

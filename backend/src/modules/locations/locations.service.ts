import { Injectable } from '@nestjs/common';
import { LocationsRepository } from './locations.repository';

@Injectable()
export class LocationsService {
  constructor(private locationsRepository: LocationsRepository) {}

  findAll() {
    return this.locationsRepository.findAll();
  }

  findById(id: number) {
    return this.locationsRepository.findById(id);
  }

  findBySede(sede: string) {
    return this.locationsRepository.findBySede(sede);
  }
}

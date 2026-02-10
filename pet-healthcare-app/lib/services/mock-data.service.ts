/**
 * Mock Data Service
 * Provides mock data for UI testing without backend
 */

import {
    AppointmentStatus,
    AppointmentType,
    PetGender,
    PetSpecies,
} from "@/constants/Enums";
import type { Appointment, Pet } from "@/lib/types";

const MOCK_PETS: Pet[] = [
  {
    id: "pet_1",
    ownerId: "1",
    clinicId: "clinic_1",
    name: "Milu",
    species: PetSpecies.DOG,
    breed: "Golden Retriever",
    dateOfBirth: "2020-05-15",
    gender: PetGender.MALE,
    weight: 25.5,
    color: "Golden",
    photoUrl: "https://via.placeholder.com/200?text=Milu",
    allergies: "Chicken",
    specialConditions: "Diabetes",
    active: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "pet_2",
    ownerId: "1",
    clinicId: "clinic_1",
    name: "Luna",
    species: PetSpecies.CAT,
    breed: "Persian",
    dateOfBirth: "2021-08-20",
    gender: PetGender.FEMALE,
    weight: 3.8,
    color: "White",
    photoUrl: "https://via.placeholder.com/200?text=Luna",
    allergies: undefined,
    specialConditions: undefined,
    active: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: "pet_3",
    ownerId: "1",
    clinicId: "clinic_1",
    name: "Charlie",
    species: PetSpecies.DOG,
    breed: "Poodle",
    dateOfBirth: "2019-03-10",
    gender: PetGender.MALE,
    weight: 8.2,
    color: "Brown",
    photoUrl: "https://via.placeholder.com/200?text=Charlie",
    allergies: "Fish",
    specialConditions: undefined,
    active: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: "apt_1",
    clinicId: "clinic_1",
    petId: "pet_1",
    ownerId: "1",
    vetId: "2",
    appointmentType: AppointmentType.CHECKUP,
    status: AppointmentStatus.CONFIRMED,
    scheduledAt: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString(),
    duration: 30,
    notes: "Regular checkup",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    pet: MOCK_PETS[0],
  },
  {
    id: "apt_2",
    clinicId: "clinic_1",
    petId: "pet_2",
    ownerId: "1",
    vetId: "2",
    appointmentType: AppointmentType.VACCINATION,
    status: AppointmentStatus.CONFIRMED,
    scheduledAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    duration: 20,
    notes: "Annual vaccination",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    pet: MOCK_PETS[1],
  },
  {
    id: "apt_3",
    clinicId: "clinic_1",
    petId: "pet_3",
    ownerId: "1",
    vetId: "2",
    appointmentType: AppointmentType.DENTAL,
    status: AppointmentStatus.CONFIRMED,
    scheduledAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    duration: 45,
    notes: "Teeth cleaning",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    pet: MOCK_PETS[2],
  },
];

const MOCK_MEDICAL_RECORDS = [
  {
    id: "record_1",
    petId: "pet_1",
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    type: "Khám tổng quát",
    description: "Khám toàn thân, sức khỏe bình thường",
  },
  {
    id: "record_2",
    petId: "pet_1",
    date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    type: "Tiêm phòng",
    description: "Tiêm rabies và các vắc-xin cơ bản",
  },
  {
    id: "record_3",
    petId: "pet_1",
    date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    type: "Xét nghiệm máu",
    description: "Kiểm tra đường huyết, xét nghiệm chức năng gan thận",
  },
];

export const mockPetsService = {
  getAll: async () => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      data: MOCK_PETS,
      message: "Success",
    };
  },

  getById: async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const pet = MOCK_PETS.find((p) => p.id === id);
    return {
      data: pet || MOCK_PETS[0],
      message: "Success",
    };
  },

  getTimeline: async (petId: string) => {
    await new Promise((resolve) => setTimeout(resolve, 400));
    return {
      data: MOCK_MEDICAL_RECORDS.filter((r) => r.petId === petId),
      message: "Success",
    };
  },

  create: async (data: any) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const newPet: Pet = {
      id: `pet_${Date.now()}`,
      ownerId: "1",
      clinicId: "clinic_1",
      name: data.name,
      species: data.species,
      breed: data.breed,
      dateOfBirth: data.dateOfBirth,
      gender: data.gender,
      weight: data.weight,
      color: data.color,
      microchipNumber: data.microchipNumber,
      allergies: data.allergies,
      specialConditions: data.specialConditions,
      active: true,
      photoUrl: `https://via.placeholder.com/200?text=${data.name}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    MOCK_PETS.push(newPet);
    return {
      data: newPet,
      message: "Pet created successfully",
    };
  },

  delete: async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const index = MOCK_PETS.findIndex((p) => p.id === id);
    if (index > -1) {
      MOCK_PETS.splice(index, 1);
    }
    return {
      data: null,
      message: "Pet deleted successfully",
    };
  },
};

export const mockAppointmentsService = {
  getAll: async () => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    return {
      data: MOCK_APPOINTMENTS,
      message: "Success",
    };
  },

  getById: async (id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    const apt = MOCK_APPOINTMENTS.find((a) => a.id === id);
    return {
      data: apt || MOCK_APPOINTMENTS[0],
      message: "Success",
    };
  },

  create: async (data: any) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const newAppointment: Appointment = {
      id: `apt_${Date.now()}`,
      clinicId: data.clinicId,
      petId: data.petId,
      ownerId: "1",
      appointmentType: data.appointmentType,
      status: AppointmentStatus.CONFIRMED,
      scheduledAt: data.scheduledAt,
      duration: data.duration || 30,
      notes: data.notes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    MOCK_APPOINTMENTS.push(newAppointment);
    return {
      data: newAppointment,
      message: "Appointment created successfully",
    };
  },
};

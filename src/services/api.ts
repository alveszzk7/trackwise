/**
 * Camada de acesso à API REST.
 * Hoje retorna dados mock; troque BASE_URL e as funções por chamadas reais
 * (o backend do documento: SQL Server / MySQL / PostgreSQL + API REST).
 *
 * Todas as escritas passam por enqueue() para suportar o modo Offline-First:
 * se não houver rede, a operação é salva localmente e sincronizada depois.
 */
import * as mock from '@/data/mock';
import { enqueue } from './offlineQueue';
import { BASE_URL } from './config';

export { BASE_URL };

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(init?.headers || {}) },
    ...init,
  });
  if (!res.ok) throw new Error(`API ${res.status}: ${path}`);
  return res.json() as Promise<T>;
}

// ---- Leituras (hoje mock; troque pelo request<T>) --------------------------
export const api = {
  async getVehicles() {
    return mock.vehicles;
  },
  async getVehicle(id: string) {
    return mock.vehicles.find((v) => v.id === id) ?? null;
  },
  async getTransactions() {
    return mock.transactions;
  },
  async getDashboard() {
    return { kpis: mock.kpis, cashflow: mock.cashflow, expenses: mock.expenseCategories };
  },
  async getM2M() {
    return mock.m2m;
  },

  // ---- Escritas (offline-first) -------------------------------------------
  async createEntry(payload: {
    type: 'receita' | 'despesa';
    amount: number;
    category: string;
    vehicleId?: string;
    paymentMethod?: string;
    date: string;
    receiptUri?: string; // foto do comprovante (URI local; enviar ao sincronizar)
  }) {
    return enqueue('POST', '/entries', payload);
  },
  async createTrip(payload: {
    vehicleId: string;
    origin: string;
    destination: string;
    odometerStart: number;
    odometerEnd: number;
  }) {
    return enqueue('POST', '/trips', payload);
  },
  async createOdometer(payload: { vehicleId: string; value: number }) {
    return enqueue('POST', '/odometer', payload);
  },
  async createVehicle(payload: { plate: string; model: string; year: string }) {
    return enqueue('POST', '/vehicles', payload);
  },
};

export { request };

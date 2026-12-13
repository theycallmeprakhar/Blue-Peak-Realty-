import { BRAND } from '../config/brand';
import {
  BUILDER_SUPER_ADMIN_USER,
  INITIAL_FLOORS,
  INITIAL_LAND_ASSETS,
  INITIAL_MANAGER_ASSIGNMENTS,
  INITIAL_OCCUPANTS,
  INITIAL_PARKING_SLOTS,
  INITIAL_PROPERTIES,
  INITIAL_PROPERTY_MANAGERS,
  INITIAL_SERVICES,
  INITIAL_SUB_PROPERTIES,
  JASUJA_ORGANIZATION,
  STAFF_USERS,
} from '../mock/data';
import type { Role, UserRecord } from '../mock/types';

export type BackendActor = {
  userId: string;
  organizationId: string;
  role: Role;
};

export type PendingUserRecord = {
  userId: string;
  name: string;
  email: string;
  createdAt: string;
};

export type NotificationRecord = {
  id: string;
  recipientUserId: string;
  template: string;
  status: string;
  payload: {
    occupancyId?: string;
    propertyId?: string;
    unitId?: string;
    monthKey?: string;
    monthLabel?: string;
    amountPaise?: number;
    dueDate?: string;
    occupantName?: string;
  };
  scheduledAt: string;
};

export type PortfolioResponse = {
  actor: BackendActor;
  properties: Array<{
    id: string;
    organizationId: string;
    name: string;
    propertyType: string;
    address: string;
    landSizeSqFt: number;
    totalSizeSqFt: number;
    parkingAreaSqFt: number;
    twoWheelerParkingSpaces: number;
    fourWheelerParkingSpaces: number;
    style: string;
    imageKey: string | null;
    createdAt: string;
  }>;
  landAssets: Array<{
    id: string;
    organizationId: string;
    linkedPropertyId: string | null;
    name: string;
    location: string;
    surveyOrPlotNumber: string;
    totalAreaSqFt: number;
    createdAt: string;
  }>;
  floors: Array<{
    id: string;
    propertyId: string;
    floorNumber: number;
    floorName: string;
    floorSizeSqFt: number;
  }>;
  units: Array<{
    id: string;
    propertyId: string;
    floorId: string;
    unitType: 'flat' | 'shop';
    unitNumber: string;
    carpetAreaSqFt: number;
    builtUpAreaSqFt: number;
    balconyAreaSqFt: number;
    occupancyStatus: 'vacant' | 'occupied' | 'notice';
  }>;
  services: Array<Record<string, unknown>>;
  payments: Array<Record<string, unknown>>;
  tickets: Array<Record<string, unknown>>;
  ticketMessages: Array<Record<string, unknown>>;
  members: Array<Record<string, unknown>>;
  pendingUsers?: PendingUserRecord[];
  notifications?: NotificationRecord[];
  assignments: Array<Record<string, unknown>>;
  occupancies: Array<Record<string, unknown>>;
  leases: Array<Record<string, unknown>>;
};

export type PropertyPayload = {
  name: string;
  propertyType: 'residential' | 'commercial' | 'mixed-use';
  address: string;
  landSizeSqFt: number;
  totalSizeSqFt: number;
  twoWheelerParkingSpaces: number;
  fourWheelerParkingSpaces: number;
  style: 'slab' | 'podium_tower' | 'stepped';
  imageKey?: string | null;
  linkedLandId?: string | null;
  assignedManagerId?: string | null;
  aboutProject?: string;
  amenities?: string[];
  googleMapsUrl?: string;
};

export type FloorPayload = {
  propertyId: string;
  floorNumber: number;
  floorName: string;
  floorSizeSqFt: number;
};

export type UnitPayload = {
  propertyId: string;
  floorId: string;
  unitType: 'flat' | 'shop';
  unitNumber: string;
  carpetAreaSqFt: number;
  builtUpAreaSqFt: number;
  balconyAreaSqFt: number;
  occupancyStatus: 'vacant' | 'occupied' | 'notice';
};

export type LandPayload = {
  name: string;
  location: string;
  surveyOrPlotNumber: string;
  totalAreaSqFt: number;
  linkedPropertyId: string | null;
};

export type ServiceRecordPayload = {
  propertyId: string;
  unitId?: string | null;
  module:
    | 'rent-agreement'
    | 'income'
    | 'cleaning'
    | 'security'
    | 'parking'
    | 'property-tax'
    | 'visitor-parking'
    | 'electricity'
    | 'service-request';
  status: string;
  title: string;
  amountPaise?: number | null;
  effectiveAt: string;
  data: Record<string, unknown>;
};

// ---------------------------------------------------------------------------
// Pure client-side in-memory portfolio store (no database or API server)
// ---------------------------------------------------------------------------

const uploadedDocumentMap = new Map<string, string>();
let idCounter = 1000;

function makeId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${idCounter}`;
}

function buildInitialPortfolio(): PortfolioResponse {
  const services: Array<Record<string, unknown>> = [];

  for (const slot of INITIAL_PARKING_SLOTS) {
    services.push({
      id: slot.id,
      propertyId: slot.propertyId,
      unitId: slot.allocatedSubPropertyId,
      module: 'parking',
      status: slot.allocatedSubPropertyId ? 'allocated' : 'available',
      title: slot.slotCode,
      effectiveAt: '2026-01-01T00:00:00.000Z',
      data: { record: { ...slot } },
    });
  }

  for (const rec of INITIAL_SERVICES.rentAgreements) {
    services.push({
      id: rec.id,
      propertyId: rec.propertyId,
      unitId: rec.subPropertyId,
      module: 'rent-agreement',
      status: rec.status,
      title: `${rec.occupantName} · Rent Agreement`,
      amountPaise: Math.round(rec.monthlyRent * 100),
      effectiveAt: `${rec.startDate}T00:00:00.000Z`,
      data: { record: { ...rec } },
    });
  }

  for (const rec of INITIAL_SERVICES.incomeRecords) {
    services.push({
      id: rec.id,
      propertyId: rec.propertyId,
      unitId: rec.subPropertyId,
      module: 'income',
      status: rec.status,
      title: rec.title,
      amountPaise: Math.round(rec.amount * 100),
      effectiveAt: `${rec.recordedDate}T00:00:00.000Z`,
      data: { record: { ...rec } },
    });
  }

  for (const rec of INITIAL_SERVICES.cleaningRecords) {
    services.push({
      id: rec.id,
      propertyId: rec.propertyId,
      unitId: null,
      module: 'cleaning',
      status: rec.status,
      title: rec.zone,
      effectiveAt: `${rec.lastServicedDate}T00:00:00.000Z`,
      data: { record: { ...rec } },
    });
  }

  for (const rec of INITIAL_SERVICES.securityRecords) {
    services.push({
      id: rec.id,
      propertyId: rec.propertyId,
      unitId: null,
      module: 'security',
      status: rec.status,
      title: rec.postName,
      effectiveAt: '2026-12-01T00:00:00.000Z',
      data: { record: { ...rec } },
    });
  }

  for (const rec of INITIAL_SERVICES.propertyTaxRecords) {
    services.push({
      id: rec.id,
      propertyId: rec.propertyId,
      unitId: rec.subPropertyId,
      module: 'property-tax',
      status: rec.status,
      title: `${rec.assessmentYear} · ${rec.municipalAccountNo}`,
      amountPaise: Math.round(rec.assessedAmount * 100),
      effectiveAt: `${rec.dueDate}T00:00:00.000Z`,
      data: { record: { ...rec } },
    });
  }

  for (const rec of INITIAL_SERVICES.visitorParkingRecords) {
    services.push({
      id: rec.id,
      propertyId: rec.propertyId,
      unitId: rec.subPropertyId,
      module: 'visitor-parking',
      status: rec.status,
      title: `${rec.visitorName} · ${rec.vehicleNumber}`,
      effectiveAt: '2026-12-04T00:00:00.000Z',
      data: { record: { ...rec } },
    });
  }

  for (const rec of INITIAL_SERVICES.electricityRecords) {
    services.push({
      id: rec.id,
      propertyId: rec.propertyId,
      unitId: rec.subPropertyId,
      module: 'electricity',
      status: rec.status,
      title: `${rec.meterNumber} · ${rec.billingMonth}`,
      amountPaise: Math.round(rec.amount * 100),
      effectiveAt: '2026-12-01T00:00:00.000Z',
      data: { record: { ...rec } },
    });
  }

  for (const rec of INITIAL_SERVICES.serviceRequests) {
    services.push({
      id: rec.id,
      propertyId: rec.propertyId,
      unitId: rec.subPropertyId,
      module: 'service-request',
      status: rec.status,
      title: rec.summary,
      effectiveAt: `${rec.createdAt}T00:00:00.000Z`,
      data: { record: { ...rec } },
    });
  }

  const payments: Array<Record<string, unknown>> = INITIAL_SERVICES.paymentProofs.map((p) => ({
    id: p.id,
    propertyId: p.propertyId,
    unitId: p.subPropertyId,
    submittedByUserId: p.submittedByUserId,
    submittedByName: p.submittedByName,
    occupantType: p.occupantType,
    billType: p.billType,
    linkedRecordId: p.linkedRecordId,
    billLabel: p.billLabel,
    amountPaise: Math.round(p.amount * 100),
    paymentMode: p.paymentMode,
    transactionId: p.transactionId,
    paymentDate: p.paymentDate,
    notes: p.notes,
    proofImageName: p.proofImageName,
    proofImageUrl: p.proofImageUrl,
    proofDocumentId: null,
    status:
      p.status === 'Approved'
        ? 'approved'
        : p.status === 'Rejected'
          ? 'rejected'
          : 'pending',
    submittedAt: p.submittedAt,
    reviewedBy: p.reviewedBy,
    reviewedAt: p.reviewedAt,
    rejectionReason: p.rejectionReason,
  }));

  const tickets: Array<Record<string, unknown>> = [];
  const ticketMessages: Array<Record<string, unknown>> = [];

  for (const t of INITIAL_SERVICES.supportTickets) {
    tickets.push({
      id: t.id,
      propertyId: t.propertyId,
      unitId: t.subPropertyId,
      raisedByUserId: t.raisedByUserId,
      raisedByName: t.raisedByName,
      occupantType: t.occupantType,
      subject: t.subject,
      category: t.category,
      priority: t.priority === 'Urgent' ? 'urgent' : 'normal',
      status:
        t.status === 'Replied'
          ? 'replied'
          : t.status === 'Resolved'
            ? 'resolved'
            : 'open',
      createdAt: t.createdAt,
      updatedAt: t.updatedAt,
    });
    for (const msg of t.messages) {
      ticketMessages.push({
        id: msg.id,
        ticketId: t.id,
        senderUserId: msg.senderUserId,
        senderName: msg.senderName,
        senderRole: msg.senderRole,
        body: msg.body,
        createdAt: msg.sentAt,
      });
    }
  }

  const members: Array<Record<string, unknown>> = [
    {
      userId: BUILDER_SUPER_ADMIN_USER.id,
      role: 'builder',
      name: BUILDER_SUPER_ADMIN_USER.displayName,
      email: BUILDER_SUPER_ADMIN_USER.email,
      contactNumber: BUILDER_SUPER_ADMIN_USER.contactNumber,
    },
    ...INITIAL_PROPERTY_MANAGERS.map((m) => ({
      userId: m.id,
      role: 'manager',
      name: m.name,
      email: m.email,
      contactNumber: m.contactNumber,
    })),
    ...STAFF_USERS.map((s) => ({
      userId: s.id,
      role: 'staff',
      name: s.displayName,
      email: s.email,
      contactNumber: s.contactNumber,
    })),
  ];

  const assignments: Array<Record<string, unknown>> = INITIAL_MANAGER_ASSIGNMENTS.map((a) => ({
    userId: a.managerId,
    propertyId: a.propertyId,
    assignedAt: a.assignedAt,
  }));

  const occupancies: Array<Record<string, unknown>> = INITIAL_OCCUPANTS.map((o) => ({
    id: o.id,
    userId: `USR-${o.id}`,
    organizationId: o.organizationId,
    occupantType: o.occupantType,
    displayName: o.displayName,
    email: o.email,
    contactNumber: o.contactNumber,
    propertyId: o.propertyId,
    unitId: o.subPropertyId,
    createdAt: o.createdAt,
  }));

  const leases: Array<Record<string, unknown>> = INITIAL_OCCUPANTS.flatMap((o) => {
    const agr = INITIAL_SERVICES.rentAgreements.find((a) => a.id === o.agreementId);
    if (!agr) return [];
    return [
      {
        id: agr.id,
        occupancyId: o.id,
        monthlyRentPaise: Math.round(agr.monthlyRent * 100),
        securityDepositPaise: Math.round(agr.securityDeposit * 100),
        startsAt: agr.startDate,
        endsAt: agr.endDate,
      },
    ];
  });

  return {
    actor: {
      userId: BUILDER_SUPER_ADMIN_USER.id,
      organizationId: JASUJA_ORGANIZATION.id,
      role: 'builder',
    },
    properties: INITIAL_PROPERTIES.map((p) => ({
      id: p.id,
      organizationId: p.organizationId,
      name: p.name,
      propertyType: p.type,
      address: p.address,
      landSizeSqFt: p.landSizeSqFt,
      totalSizeSqFt: p.totalSizeSqFt,
      parkingAreaSqFt: 0,
      twoWheelerParkingSpaces: p.twoWheelerParkingSpaces,
      fourWheelerParkingSpaces: p.fourWheelerParkingSpaces,
      style: p.style,
      imageKey: p.imageKey || null,
      createdAt: p.createdAt,
    })),
    landAssets: INITIAL_LAND_ASSETS.map((l) => ({
      id: l.id,
      organizationId: l.organizationId,
      linkedPropertyId: l.linkedPropertyId,
      name: l.name,
      location: l.location,
      surveyOrPlotNumber: l.surveyOrPlotNumber,
      totalAreaSqFt: l.totalAreaSqFt,
      createdAt: l.createdAt,
    })),
    floors: INITIAL_FLOORS.map((f) => ({ ...f })),
    units: INITIAL_SUB_PROPERTIES.map((u) => ({
      id: u.id,
      propertyId: u.propertyId,
      floorId: u.floorId,
      unitType: u.type,
      unitNumber: u.unitNumber,
      carpetAreaSqFt: u.carpetAreaSqFt,
      builtUpAreaSqFt: u.builtUpAreaSqFt,
      balconyAreaSqFt: u.balconyAreaSqFt,
      occupancyStatus: u.occupancyStatus,
    })),
    services,
    payments,
    tickets,
    ticketMessages,
    members,
    pendingUsers: [],
    notifications: [],
    assignments,
    occupancies,
    leases,
  };
}

const memoryStore: PortfolioResponse = buildInitialPortfolio();

function clonePortfolio(): PortfolioResponse {
  return {
    ...memoryStore,
    properties: memoryStore.properties.map((p) => ({ ...p })),
    landAssets: memoryStore.landAssets.map((l) => ({ ...l })),
    floors: memoryStore.floors.map((f) => ({ ...f })),
    units: memoryStore.units.map((u) => ({ ...u })),
    services: memoryStore.services.map((s) => ({ ...s })),
    payments: memoryStore.payments.map((p) => ({ ...p })),
    tickets: memoryStore.tickets.map((t) => ({ ...t })),
    ticketMessages: memoryStore.ticketMessages.map((m) => ({ ...m })),
    members: memoryStore.members.map((m) => ({ ...m })),
    pendingUsers: [...(memoryStore.pendingUsers ?? [])],
    notifications: [...(memoryStore.notifications ?? [])],
    assignments: memoryStore.assignments.map((a) => ({ ...a })),
    occupancies: memoryStore.occupancies.map((o) => ({ ...o })),
    leases: memoryStore.leases.map((l) => ({ ...l })),
  };
}

export function resolveUploadedDocumentUrl(idOrUrl?: string | null): string {
  if (!idOrUrl) return '';
  if (
    idOrUrl.startsWith('data:') ||
    idOrUrl.startsWith('http://') ||
    idOrUrl.startsWith('https://') ||
    idOrUrl.startsWith('blob:')
  ) {
    return idOrUrl;
  }
  return uploadedDocumentMap.get(idOrUrl) ?? '';
}

export async function getPortfolio(): Promise<PortfolioResponse> {
  return clonePortfolio();
}

export function refreshPortfolio(hydrate: (portfolio: PortfolioResponse) => void) {
  hydrate(clonePortfolio());
}

function compressImageToDataUrl(file: File, maxWidth = 800, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read image file'));
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Unable to read file'));
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.readAsDataURL(file);
  });
}

export async function uploadPropertyImage(file: File): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Please upload a JPG, PNG, or WebP image.');
  }
  if (file.size > 2_000_000) {
    throw new Error('Image must be 2 MB or smaller.');
  }
  return compressImageToDataUrl(file);
}

export async function uploadDocument(file: File, _purpose: string) {
  const dataUrl = file.type.startsWith('image/')
    ? await compressImageToDataUrl(file, 1024, 0.8)
    : await readFileAsDataUrl(file);
  const id = makeId('DOC');
  uploadedDocumentMap.set(id, dataUrl);
  return { id, url: dataUrl };
}

function upsertPropertyProfile(propertyId: string, input: PropertyPayload) {
  const existingIdx = memoryStore.services.findIndex(
    (s) => s.propertyId === propertyId && s.module === 'property-profile',
  );
  const row = {
    id: existingIdx >= 0 ? String(memoryStore.services[existingIdx].id) : makeId('PROF'),
    propertyId,
    unitId: null,
    module: 'property-profile',
    status: 'active',
    title: 'Property Profile',
    effectiveAt: new Date().toISOString(),
    data: {
      aboutProject: input.aboutProject ?? '',
      amenities: input.amenities ?? [],
      googleMapsUrl: input.googleMapsUrl ?? '',
    },
  };
  if (existingIdx >= 0) {
    memoryStore.services[existingIdx] = row;
  } else {
    memoryStore.services.push(row);
  }
}

export async function createProperty(input: PropertyPayload) {
  const id = makeId('PROP');
  const created = {
    id,
    organizationId: JASUJA_ORGANIZATION.id,
    name: input.name.trim(),
    propertyType: input.propertyType,
    address: input.address.trim(),
    landSizeSqFt: Number(input.landSizeSqFt),
    totalSizeSqFt: Number(input.totalSizeSqFt),
    parkingAreaSqFt: 0,
    twoWheelerParkingSpaces: Number(input.twoWheelerParkingSpaces ?? 0),
    fourWheelerParkingSpaces: Number(input.fourWheelerParkingSpaces ?? 0),
    style: input.style,
    imageKey: input.imageKey ?? null,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  memoryStore.properties.push(created);

  if (input.linkedLandId) {
    memoryStore.landAssets = memoryStore.landAssets.map((l) =>
      l.id === input.linkedLandId ? { ...l, linkedPropertyId: id } : l,
    );
  }
  if (input.assignedManagerId) {
    memoryStore.assignments = memoryStore.assignments.filter((a) => a.propertyId !== id);
    memoryStore.assignments.push({
      userId: input.assignedManagerId,
      propertyId: id,
      assignedAt: new Date().toISOString().slice(0, 10),
    });
  }
  upsertPropertyProfile(id, input);
  return { ...created };
}

export async function updateProperty(id: string, input: PropertyPayload) {
  const idx = memoryStore.properties.findIndex((p) => p.id === id);
  if (idx < 0) throw new Error('Property record not found.');
  const updated = {
    ...memoryStore.properties[idx],
    name: input.name.trim(),
    propertyType: input.propertyType,
    address: input.address.trim(),
    landSizeSqFt: Number(input.landSizeSqFt),
    totalSizeSqFt: Number(input.totalSizeSqFt),
    twoWheelerParkingSpaces: Number(input.twoWheelerParkingSpaces ?? 0),
    fourWheelerParkingSpaces: Number(input.fourWheelerParkingSpaces ?? 0),
    style: input.style,
    imageKey: input.imageKey !== undefined ? input.imageKey : memoryStore.properties[idx].imageKey,
  };
  memoryStore.properties[idx] = updated;

  memoryStore.landAssets = memoryStore.landAssets.map((l) => {
    if (l.id === input.linkedLandId) return { ...l, linkedPropertyId: id };
    if (l.linkedPropertyId === id) return { ...l, linkedPropertyId: null };
    return l;
  });

  if (input.assignedManagerId !== undefined) {
    memoryStore.assignments = memoryStore.assignments.filter((a) => a.propertyId !== id);
    if (input.assignedManagerId) {
      memoryStore.assignments.push({
        userId: input.assignedManagerId,
        propertyId: id,
        assignedAt: new Date().toISOString().slice(0, 10),
      });
    }
  }
  upsertPropertyProfile(id, input);
  return { ...updated };
}

export async function deleteProperty(id: string) {
  memoryStore.properties = memoryStore.properties.filter((p) => p.id !== id);
  memoryStore.floors = memoryStore.floors.filter((f) => f.propertyId !== id);
  memoryStore.units = memoryStore.units.filter((u) => u.propertyId !== id);
  memoryStore.assignments = memoryStore.assignments.filter((a) => a.propertyId !== id);
  memoryStore.landAssets = memoryStore.landAssets.map((l) =>
    l.linkedPropertyId === id ? { ...l, linkedPropertyId: null } : l,
  );
  memoryStore.services = memoryStore.services.filter((s) => s.propertyId !== id);
  return { deletedId: id };
}

export async function createFloor(input: FloorPayload) {
  const created = {
    id: makeId('FLR'),
    propertyId: input.propertyId,
    floorNumber: Number(input.floorNumber),
    floorName: input.floorName.trim(),
    floorSizeSqFt: Number(input.floorSizeSqFt),
  };
  memoryStore.floors.push(created);
  return { ...created };
}

export async function updateFloor(id: string, input: FloorPayload) {
  const idx = memoryStore.floors.findIndex((f) => f.id === id);
  if (idx < 0) throw new Error('Floor record not found.');
  const updated = {
    ...memoryStore.floors[idx],
    floorNumber: Number(input.floorNumber),
    floorName: input.floorName.trim(),
    floorSizeSqFt: Number(input.floorSizeSqFt),
  };
  memoryStore.floors[idx] = updated;
  return { ...updated };
}

export async function createUnit(input: UnitPayload) {
  const created = {
    id: makeId(input.unitType === 'flat' ? 'FLAT' : 'SHOP'),
    propertyId: input.propertyId,
    floorId: input.floorId,
    unitType: input.unitType,
    unitNumber: input.unitNumber.trim(),
    carpetAreaSqFt: Number(input.carpetAreaSqFt),
    builtUpAreaSqFt: Number(input.builtUpAreaSqFt),
    balconyAreaSqFt: Number(input.balconyAreaSqFt ?? 0),
    occupancyStatus: input.occupancyStatus,
  };
  memoryStore.units.push(created);
  return { ...created };
}

export async function updateUnit(id: string, input: UnitPayload) {
  const idx = memoryStore.units.findIndex((u) => u.id === id);
  if (idx < 0) throw new Error('Unit record not found.');
  const updated = {
    ...memoryStore.units[idx],
    propertyId: input.propertyId,
    floorId: input.floorId,
    unitType: input.unitType,
    unitNumber: input.unitNumber.trim(),
    carpetAreaSqFt: Number(input.carpetAreaSqFt),
    builtUpAreaSqFt: Number(input.builtUpAreaSqFt),
    balconyAreaSqFt: Number(input.balconyAreaSqFt ?? 0),
    occupancyStatus: input.occupancyStatus,
  };
  memoryStore.units[idx] = updated;
  return { ...updated };
}

export async function deleteUnit(id: string) {
  memoryStore.units = memoryStore.units.filter((u) => u.id !== id);
  return { deletedId: id };
}

export async function createLandAsset(input: LandPayload) {
  const created = {
    id: makeId('LAND'),
    organizationId: JASUJA_ORGANIZATION.id,
    linkedPropertyId: input.linkedPropertyId || null,
    name: input.name.trim(),
    location: input.location.trim(),
    surveyOrPlotNumber: input.surveyOrPlotNumber.trim(),
    totalAreaSqFt: Number(input.totalAreaSqFt),
    createdAt: new Date().toISOString().slice(0, 10),
  };
  memoryStore.landAssets.push(created);
  return { ...created };
}

export async function updateLandAsset(id: string, input: LandPayload) {
  const idx = memoryStore.landAssets.findIndex((l) => l.id === id);
  if (idx < 0) throw new Error('Land asset not found.');
  const updated = {
    ...memoryStore.landAssets[idx],
    linkedPropertyId: input.linkedPropertyId || null,
    name: input.name.trim(),
    location: input.location.trim(),
    surveyOrPlotNumber: input.surveyOrPlotNumber.trim(),
    totalAreaSqFt: Number(input.totalAreaSqFt),
  };
  memoryStore.landAssets[idx] = updated;
  return { ...updated };
}

export async function deleteLandAsset(id: string) {
  memoryStore.landAssets = memoryStore.landAssets.filter((l) => l.id !== id);
  return { deletedId: id };
}

export async function createServiceRecord(input: ServiceRecordPayload) {
  const existingRecord = (input.data as { record?: { id?: string } })?.record;
  const id = existingRecord?.id || makeId('SRV');
  const row: Record<string, unknown> = {
    id,
    propertyId: input.propertyId,
    unitId: input.unitId ?? null,
    module: input.module,
    status: input.status,
    title: input.title,
    amountPaise: input.amountPaise ?? null,
    effectiveAt: input.effectiveAt,
    data: input.data,
  };
  // Replace singleton payment-settings row if updating settings
  if (input.status === 'payment-settings') {
    memoryStore.services = memoryStore.services.filter((s) => s.status !== 'payment-settings');
  }
  const existingIdx = memoryStore.services.findIndex((s) => String(s.id) === id);
  if (existingIdx >= 0) {
    memoryStore.services[existingIdx] = row;
  } else {
    memoryStore.services.unshift(row);
  }
  return { ...row };
}

export async function updateServiceRecord(id: string, input: ServiceRecordPayload) {
  const idx = memoryStore.services.findIndex((s) => String(s.id) === id);
  const row: Record<string, unknown> = {
    id,
    propertyId: input.propertyId,
    unitId: input.unitId ?? null,
    module: input.module,
    status: input.status,
    title: input.title,
    amountPaise: input.amountPaise ?? null,
    effectiveAt: input.effectiveAt,
    data: input.data,
  };
  if (idx >= 0) {
    memoryStore.services[idx] = row;
  } else {
    memoryStore.services.unshift(row);
  }
  return { ...row };
}

export async function submitPayment(input: {
  id?: string;
  propertyId: string;
  unitId?: string | null;
  submittedByUserId?: string;
  submittedByName?: string;
  occupantType?: 'tenant' | 'shopkeeper';
  billType: 'electricity' | 'property-tax' | 'rent';
  linkedRecordId?: string;
  billLabel?: string;
  amountPaise: number;
  paymentMode: 'UPI' | 'NEFT / IMPS' | 'Bank Transfer' | 'Cheque';
  transactionId: string;
  paymentDate?: string;
  notes?: string;
  proofImageName?: string;
  proofImageUrl?: string;
  proofDocumentId?: string | null;
}) {
  const id = input.id || makeId('PAY');
  const row: Record<string, unknown> = {
    id,
    propertyId: input.propertyId,
    unitId: input.unitId ?? null,
    submittedByUserId: input.submittedByUserId ?? BUILDER_SUPER_ADMIN_USER.id,
    submittedByName: input.submittedByName ?? 'Occupant',
    occupantType: input.occupantType ?? 'tenant',
    billType: input.billType,
    linkedRecordId: input.linkedRecordId ?? '',
    billLabel: input.billLabel ?? `${input.billType} payment`,
    amountPaise: input.amountPaise,
    paymentMode: input.paymentMode,
    transactionId: input.transactionId,
    paymentDate: input.paymentDate ?? new Date().toISOString().slice(0, 10),
    notes: input.notes,
    proofImageName: input.proofImageName ?? 'Uploaded receipt',
    proofImageUrl: input.proofImageUrl || resolveUploadedDocumentUrl(input.proofDocumentId),
    proofDocumentId: input.proofDocumentId ?? null,
    status: 'pending',
    submittedAt: new Date().toISOString(),
  };
  memoryStore.payments.unshift(row);
  return { ...row };
}

export async function reviewPayment(
  id: string,
  decision: 'approve' | 'reject',
  rejectionReason?: string,
) {
  const idx = memoryStore.payments.findIndex((p) => String(p.id) === id);
  if (idx >= 0) {
    memoryStore.payments[idx] = {
      ...memoryStore.payments[idx],
      status: decision === 'approve' ? 'approved' : 'rejected',
      reviewedAt: new Date().toISOString().slice(0, 10),
      rejectionReason: decision === 'reject' ? rejectionReason : undefined,
    };
    return { ...memoryStore.payments[idx] };
  }
  return { id, status: decision === 'approve' ? 'approved' : 'rejected' };
}

export async function createTicket(input: {
  id?: string;
  propertyId: string;
  unitId?: string | null;
  raisedByUserId?: string;
  raisedByName?: string;
  occupantType?: 'tenant' | 'shopkeeper';
  category: string;
  subject: string;
  priority: 'normal' | 'urgent';
  message: string;
}) {
  const id = input.id || makeId('TKT');
  const now = new Date().toISOString();
  const ticketRow: Record<string, unknown> = {
    id,
    propertyId: input.propertyId,
    unitId: input.unitId ?? null,
    raisedByUserId: input.raisedByUserId ?? BUILDER_SUPER_ADMIN_USER.id,
    raisedByName: input.raisedByName ?? 'Occupant',
    occupantType: input.occupantType ?? 'tenant',
    category: input.category,
    subject: input.subject,
    priority: input.priority,
    status: 'open',
    createdAt: now,
    updatedAt: now,
  };
  memoryStore.tickets.unshift(ticketRow);
  memoryStore.ticketMessages.push({
    id: makeId('MSG'),
    ticketId: id,
    senderUserId: input.raisedByUserId ?? BUILDER_SUPER_ADMIN_USER.id,
    senderName: input.raisedByName ?? 'Occupant',
    senderRole: 'tenant',
    body: input.message,
    createdAt: now,
  });
  return { ...ticketRow };
}

export async function replyToTicket(
  id: string,
  body: string,
  sender?: { userId?: string; name?: string; role?: Role },
) {
  const now = new Date().toISOString();
  const msg: Record<string, unknown> = {
    id: makeId('MSG'),
    ticketId: id,
    senderUserId: sender?.userId ?? BUILDER_SUPER_ADMIN_USER.id,
    senderName: sender?.name ?? BRAND.superAdminName,
    senderRole: sender?.role ?? 'manager',
    body,
    createdAt: now,
  };
  memoryStore.ticketMessages.push(msg);
  const idx = memoryStore.tickets.findIndex((t) => String(t.id) === id);
  if (idx >= 0) {
    memoryStore.tickets[idx] = {
      ...memoryStore.tickets[idx],
      status: sender?.role === 'tenant' ? 'open' : 'replied',
      updatedAt: now,
    };
  }
  return { ...msg };
}

export async function setTicketStatus(id: string, status: string) {
  const idx = memoryStore.tickets.findIndex((t) => String(t.id) === id);
  if (idx >= 0) {
    memoryStore.tickets[idx] = {
      ...memoryStore.tickets[idx],
      status,
      updatedAt: new Date().toISOString(),
    };
    return { ...memoryStore.tickets[idx] };
  }
  return { id, status };
}

export async function saveManager(input: {
  name?: string;
  email: string;
  contactNumber: string;
  propertyIds: string[];
  password?: string;
}) {
  const normalizedEmail = input.email.trim().toLowerCase();
  const existingIdx = memoryStore.members.findIndex(
    (m) => m.role === 'manager' && String(m.email).toLowerCase() === normalizedEmail,
  );
  const managerId =
    existingIdx >= 0 ? String(memoryStore.members[existingIdx].userId) : makeId('MGR');

  const memberRow: Record<string, unknown> = {
    userId: managerId,
    role: 'manager',
    name: input.name?.trim() || (existingIdx >= 0 ? String(memoryStore.members[existingIdx].name) : 'Property Manager'),
    email: input.email.trim(),
    contactNumber: input.contactNumber.trim(),
  };

  if (existingIdx >= 0) {
    memoryStore.members[existingIdx] = memberRow;
  } else {
    memoryStore.members.push(memberRow);
  }

  memoryStore.assignments = memoryStore.assignments.filter(
    (a) => String(a.userId) !== managerId && !input.propertyIds.includes(String(a.propertyId)),
  );
  const today = new Date().toISOString().slice(0, 10);
  for (const propertyId of input.propertyIds) {
    memoryStore.assignments.push({
      userId: managerId,
      propertyId,
      assignedAt: today,
    });
  }

  return { ...memberRow };
}

export async function createOccupancy(input: {
  propertyId: string;
  unitId: string;
  occupantType: 'tenant' | 'shopkeeper';
  displayName: string;
  email: string;
  contactNumber: string;
  monthlyRentPaise: number;
  securityDepositPaise: number;
  startsAt: string;
  endsAt: string;
}) {
  const occId = makeId('OCC');
  const leaseId = makeId('AGR');
  const occRow: Record<string, unknown> = {
    id: occId,
    userId: `USR-${occId}`,
    organizationId: JASUJA_ORGANIZATION.id,
    occupantType: input.occupantType,
    displayName: input.displayName.trim(),
    email: input.email.trim(),
    contactNumber: input.contactNumber.trim(),
    propertyId: input.propertyId,
    unitId: input.unitId,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  memoryStore.occupancies.unshift(occRow);
  memoryStore.leases.unshift({
    id: leaseId,
    occupancyId: occId,
    monthlyRentPaise: input.monthlyRentPaise,
    securityDepositPaise: input.securityDepositPaise,
    startsAt: input.startsAt,
    endsAt: input.endsAt,
  });
  memoryStore.units = memoryStore.units.map((u) =>
    u.id === input.unitId ? { ...u, occupancyStatus: 'occupied' } : u,
  );
  return { ...occRow };
}

export async function updateOccupancy(
  id: string,
  input: {
    propertyId: string;
    unitId: string;
    occupantType: 'tenant' | 'shopkeeper';
    displayName: string;
    email: string;
    contactNumber: string;
    monthlyRentPaise: number;
    securityDepositPaise: number;
    startsAt: string;
    endsAt: string;
  },
) {
  const idx = memoryStore.occupancies.findIndex((o) => String(o.id) === id);
  if (idx < 0) throw new Error('Occupant record not found.');
  memoryStore.occupancies[idx] = {
    ...memoryStore.occupancies[idx],
    propertyId: input.propertyId,
    unitId: input.unitId,
    occupantType: input.occupantType,
    displayName: input.displayName.trim(),
    email: input.email.trim(),
    contactNumber: input.contactNumber.trim(),
  };
  const leaseIdx = memoryStore.leases.findIndex((l) => String(l.occupancyId) === id);
  if (leaseIdx >= 0) {
    memoryStore.leases[leaseIdx] = {
      ...memoryStore.leases[leaseIdx],
      monthlyRentPaise: input.monthlyRentPaise,
      securityDepositPaise: input.securityDepositPaise,
      startsAt: input.startsAt,
      endsAt: input.endsAt,
    };
  }
  return { ...memoryStore.occupancies[idx] };
}

export async function deleteOccupancy(id: string) {
  const existing = memoryStore.occupancies.find((o) => String(o.id) === id);
  memoryStore.occupancies = memoryStore.occupancies.filter((o) => String(o.id) !== id);
  memoryStore.leases = memoryStore.leases.filter((l) => String(l.occupancyId) !== id);
  if (existing?.unitId) {
    memoryStore.units = memoryStore.units.map((u) =>
      u.id === String(existing.unitId) ? { ...u, occupancyStatus: 'vacant' } : u,
    );
  }
  return { deletedId: id };
}

export async function runRentReminders() {
  const now = new Date();
  const monthKey = now.toISOString().slice(0, 7);
  const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(
    now,
  );
  const dueDate = `${monthKey}-05`;
  let createdCount = 0;

  memoryStore.notifications ??= [];
  for (const occ of memoryStore.occupancies) {
    const lease = memoryStore.leases.find((l) => String(l.occupancyId) === String(occ.id));
    if (!lease) continue;
    const alreadyExists = memoryStore.notifications.some(
      (n) => n.payload.occupancyId === String(occ.id) && n.payload.monthKey === monthKey,
    );
    if (alreadyExists) continue;
    memoryStore.notifications.unshift({
      id: makeId('NTF'),
      recipientUserId: String(occ.userId ?? occ.id),
      template: 'rent-reminder',
      status: 'sent',
      payload: {
        occupancyId: String(occ.id),
        propertyId: String(occ.propertyId),
        unitId: String(occ.unitId),
        monthKey,
        monthLabel,
        amountPaise: Number(lease.monthlyRentPaise ?? 0),
        dueDate,
        occupantName: String(occ.displayName),
      },
      scheduledAt: now.toISOString(),
    });
    createdCount += 1;
  }

  return { createdCount };
}

export function actorToUser(
  actor: BackendActor,
  identity: { name: string; email: string },
  portfolio?: PortfolioResponse,
): UserRecord {
  const roleTitles: Record<Role, UserRecord['roleTitle']> = {
    builder: 'Builder — Super Admin',
    manager: 'Property Manager — Admin',
    tenant: 'Tenant — Resident',
    staff: 'Operations Staff — Facility & Security',
  };
  const occupancy = portfolio?.occupancies.find((item) => String(item.userId) === actor.userId);
  return {
    id: actor.userId,
    organizationId: actor.organizationId,
    role: actor.role,
    roleTitle: roleTitles[actor.role],
    displayName: actor.role === 'builder' ? BRAND.superAdminName : identity.name,
    email: identity.email,
    contactNumber: '',
    ...(actor.role === 'manager' ? { managerId: actor.userId } : {}),
    ...(actor.role === 'tenant' && occupancy
      ? {
          occupantId: String(occupancy.id),
          occupantType: String(occupancy.occupantType) as 'tenant' | 'shopkeeper',
          tenantPropertyId: String(occupancy.propertyId),
          tenantUnitId: String(occupancy.unitId),
        }
      : {}),
  };
}

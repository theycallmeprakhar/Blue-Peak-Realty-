import React from 'react';
import { ArrowLeft, ArrowRight, Building2, ShieldCheck, Store, UserCheck, Wrench } from 'lucide-react';
import { BRAND } from '../../config/brand';
import type { Role, UserRecord } from '../../mock/types';
import { Button } from '../primitives/Button';
import { JasujaLogo } from '../primitives/JasujaLogo';
import { Login3DScene } from '../three/Login3DScene';

export interface LoginViewProps {
  demoUsers: UserRecord[];
  onQuickRoleSignIn: (userId: string) => void;
  onBackLanding: () => void;
}

const ROLE_GROUPS: Array<{
  role: Role;
  heading: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  {
    role: 'builder',
    heading: 'Builder · Super Admin',
    subtitle: 'Full portfolio, financials, master registrations & approvals',
    icon: ShieldCheck,
  },
  {
    role: 'manager',
    heading: 'Property Managers',
    subtitle: 'Assigned building operations, tenant onboarding & verifications',
    icon: Building2,
  },
  {
    role: 'tenant',
    heading: 'Tenants & Shopkeepers',
    subtitle: 'Rent agreements, utility bills, receipt uploads & helpdesk',
    icon: Store,
  },
  {
    role: 'staff',
    heading: 'Facility & Security Staff',
    subtitle: 'Daily cleaning schedules, security shifts & visitor parking',
    icon: Wrench,
  },
];

export function LoginView({ demoUsers, onQuickRoleSignIn, onBackLanding }: LoginViewProps) {
  return (
    <div className="min-h-screen workspace-ambient-bg flex flex-col">
      <header className="h-16 bg-white/85 backdrop-blur-xl border-b border-[#E2E8F0] px-4 sm:px-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" leftIcon={<ArrowLeft className="w-4 h-4" />} onClick={onBackLanding}>
            Back
          </Button>
          <JasujaLogo size="sm" />
        </div>
        <span className="text-xs text-[#64748B] hidden sm:inline">{BRAND.city}</span>
      </header>

      <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <section className="lg:col-span-6 xl:col-span-7 relative min-h-[260px] lg:min-h-0 border-b lg:border-b-0 lg:border-r border-[#DCE8E2] overflow-hidden">
          <Login3DScene />
          <div className="absolute bottom-4 left-4 right-4 sm:right-auto max-w-md rounded-[14px] bg-white/95 backdrop-blur-md border border-[#DCE8E2] px-4 py-3 shadow-xs pointer-events-none">
            <p className="text-xs font-semibold text-[#0F172A]">{BRAND.name} · Property Workspace</p>
            <p className="text-xs text-[#475569] mt-0.5">
              Interactive role-scoped portals for builders, managers, tenants, shopkeepers, and facility staff
            </p>
          </div>
        </section>

        <section className="lg:col-span-6 xl:col-span-5 flex flex-col justify-center p-5 sm:p-8 lg:p-10 bg-white overflow-y-auto">
          <div className="max-w-lg w-full mx-auto space-y-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#047857]">{BRAND.name}</p>
              <h1 className="font-display text-2xl sm:text-[26px] font-semibold text-[#0F172A] mt-1">
                Select Workspace Role
              </h1>
              <p className="text-sm text-[#475569] mt-1">
                Choose any profile below to enter the interactive portal immediately.
              </p>
            </div>

            <div className="space-y-5">
              {ROLE_GROUPS.map((group) => {
                const groupUsers = demoUsers.filter((u) => u.role === group.role);
                if (groupUsers.length === 0) return null;
                const Icon = group.icon;

                return (
                  <div key={group.role} className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-[7px] bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] flex items-center justify-center shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                      </span>
                      <div>
                        <h2 className="text-xs font-semibold text-[#0F172A] leading-tight">{group.heading}</h2>
                        <p className="text-[11px] text-[#64748B]">{group.subtitle}</p>
                      </div>
                    </div>

                    <div
                      className={
                        group.role === 'builder'
                          ? 'grid grid-cols-1 gap-2'
                          : 'grid grid-cols-1 sm:grid-cols-2 gap-2'
                      }
                    >
                      {groupUsers.map((u) => {
                        const isBuilder = u.role === 'builder';
                        return (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => onQuickRoleSignIn(u.id)}
                            className={`group text-left rounded-[12px] border px-3.5 py-2.5 transition-all cursor-pointer flex items-center justify-between gap-2 ${
                              isBuilder
                                ? 'bg-[#059669] border-[#059669] text-white hover:bg-[#047857] shadow-xs'
                                : 'bg-[#F7FBFA] border-[#DCE8E2] hover:bg-[#ECFDF5] hover:border-[#059669]'
                            }`}
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5">
                                {isBuilder && <UserCheck className="w-3.5 h-3.5 text-[#D1FAE5] shrink-0" />}
                                <p
                                  className={`text-xs font-semibold truncate ${
                                    isBuilder ? 'text-white' : 'text-[#0F172A]'
                                  }`}
                                >
                                  {u.displayName}
                                </p>
                              </div>
                              <p
                                className={`text-[11px] truncate mt-0.5 ${
                                  isBuilder ? 'text-[#D1FAE5]' : 'text-[#047857]'
                                }`}
                              >
                                {u.roleTitle}
                              </p>
                            </div>
                            <ArrowRight
                              className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 ${
                                isBuilder ? 'text-white' : 'text-[#059669]'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

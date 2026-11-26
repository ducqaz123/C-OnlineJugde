import { createContext, useContext, useState, useCallback, useMemo, ReactNode } from 'react';
import { Organization, OrganizationJoinRequest } from '../types';
import { mockOrganizations } from '../lib/mockData';

interface OrganizationsContextType {
  organizations: Organization[];
  joinRequests: OrganizationJoinRequest[];
  createOrganization: (org: Omit<Organization, 'id' | 'createdAt' | 'studentIds'>) => void;
  addStudentToOrganization: (orgId: string, studentId: string) => void;
  removeStudentFromOrganization: (orgId: string, studentId: string) => void;
  deleteOrganization: (orgId: string, onDeleteContests?: (orgId: string) => void) => void;
  createJoinRequest: (orgId: string, studentId: string) => void;
  approveJoinRequest: (requestId: string) => void;
  rejectJoinRequest: (requestId: string) => void;
}

const OrganizationsContext = createContext<OrganizationsContextType | undefined>(undefined);

export function OrganizationsProvider({ children }: { children: ReactNode }) {
  // Không lưu vào localStorage, chỉ giữ trong memory
  const [organizations, setOrganizations] = useState<Organization[]>([...mockOrganizations]);
  const [joinRequests, setJoinRequests] = useState<OrganizationJoinRequest[]>([]);

  const createOrganization = useCallback((org: Omit<Organization, 'id' | 'createdAt' | 'studentIds'>) => {
    const newOrg: Organization = {
      ...org,
      id: 'org_' + Date.now(),
      createdAt: new Date().toISOString(),
      studentIds: [],
    };
    setOrganizations(prev => [...prev, newOrg]);
  }, []);

  const addStudentToOrganization = useCallback((orgId: string, studentId: string) => {
    setOrganizations(prev => prev.map(org => {
      if (org.id === orgId && !org.studentIds.includes(studentId)) {
        return { ...org, studentIds: [...org.studentIds, studentId] };
      }
      return org;
    }));
  }, []);

  const removeStudentFromOrganization = useCallback((orgId: string, studentId: string) => {
    setOrganizations(prev => prev.map(org => {
      if (org.id === orgId) {
        return { ...org, studentIds: org.studentIds.filter(id => id !== studentId) };
      }
      return org;
    }));
  }, []);

  const deleteOrganization = useCallback((orgId: string, onDeleteContests?: (orgId: string) => void) => {
    setOrganizations(prev => prev.filter(org => org.id !== orgId));
    setJoinRequests(prev => prev.filter(req => req.organizationId !== orgId));
    if (onDeleteContests) {
      onDeleteContests(orgId);
    }
  }, []);

  const createJoinRequest = useCallback((orgId: string, studentId: string) => {
    const newRequest: OrganizationJoinRequest = {
      id: 'req_' + Date.now(),
      organizationId: orgId,
      studentId,
      status: 'pending',
      requestedAt: new Date().toISOString(),
    };
    setJoinRequests(prev => [...prev, newRequest]);
  }, []);

  const approveJoinRequest = useCallback((requestId: string) => {
    setJoinRequests(prev => {
      const request = prev.find(req => req.id === requestId);
      if (request) {
        // Add student to organization
        setOrganizations(orgs => orgs.map(org => {
          if (org.id === request.organizationId && !org.studentIds.includes(request.studentId)) {
            return { ...org, studentIds: [...org.studentIds, request.studentId] };
          }
          return org;
        }));
        // Update request status
        return prev.map(req =>
          req.id === requestId
            ? { ...req, status: 'approved' as const, respondedAt: new Date().toISOString() }
            : req
        );
      }
      return prev;
    });
  }, []);

  const rejectJoinRequest = useCallback((requestId: string) => {
    setJoinRequests(prev => prev.map(req =>
      req.id === requestId
        ? { ...req, status: 'rejected' as const, respondedAt: new Date().toISOString() }
        : req
    ));
  }, []);

  const value = useMemo(() => ({
    organizations,
    joinRequests,
    createOrganization,
    addStudentToOrganization,
    removeStudentFromOrganization,
    deleteOrganization,
    createJoinRequest,
    approveJoinRequest,
    rejectJoinRequest,
  }), [
    organizations,
    joinRequests,
    createOrganization,
    addStudentToOrganization,
    removeStudentFromOrganization,
    deleteOrganization,
    createJoinRequest,
    approveJoinRequest,
    rejectJoinRequest,
  ]);

  return (
    <OrganizationsContext.Provider value={value}>
      {children}
    </OrganizationsContext.Provider>
  );
}

export function useOrganizations() {
  const context = useContext(OrganizationsContext);
  if (context === undefined) {
    throw new Error('useOrganizations must be used within an OrganizationsProvider');
  }
  return context;
}
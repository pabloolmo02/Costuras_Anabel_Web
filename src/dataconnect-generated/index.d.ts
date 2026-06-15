import { ConnectorConfig, DataConnect, QueryRef, QueryPromise, ExecuteQueryOptions, MutationRef, MutationPromise } from 'firebase/data-connect';

export const connectorConfig: ConnectorConfig;

export type TimestampString = string;
export type UUIDString = string;
export type Int64String = string;
export type DateString = string;




export interface Appointment_Key {
  id: UUIDString;
  __typename?: 'Appointment_Key';
}

export interface CreateAppointmentData {
  appointment_insert: Appointment_Key;
}

export interface CreateAppointmentVariables {
  tailorProfileId: UUIDString;
  appointmentDate: DateString;
  appointmentTime: string;
  notes?: string | null;
  purpose?: string | null;
}

export interface CreateUserData {
  user_insert: User_Key;
}

export interface CreateUserVariables {
  displayName: string;
  email: string;
  userType: string;
  phoneNumber?: string | null;
  profilePictureUrl?: string | null;
  bio?: string | null;
}

export interface GetMyTailorProfileData {
  tailorProfiles: ({
    id: UUIDString;
    businessName: string;
    servicesOffered: string[];
    contactEmail: string;
    businessAddress?: string | null;
    websiteUrl?: string | null;
    averageLeadTime?: string | null;
  } & TailorProfile_Key)[];
}

export interface ListMyOrdersData {
  orders: ({
    id: UUIDString;
    orderDate: DateString;
    dueDate: DateString;
    status: string;
    description?: string | null;
    price?: number | null;
    tailorProfile: {
      businessName: string;
      contactEmail: string;
    };
  } & Order_Key)[];
}

export interface Order_Key {
  id: UUIDString;
  __typename?: 'Order_Key';
}

export interface PortfolioItem_Key {
  id: UUIDString;
  __typename?: 'PortfolioItem_Key';
}

export interface TailorProfile_Key {
  id: UUIDString;
  __typename?: 'TailorProfile_Key';
}

export interface User_Key {
  id: UUIDString;
  __typename?: 'User_Key';
}

interface CreateUserRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateUserVariables): MutationRef<CreateUserData, CreateUserVariables>;
  operationName: string;
}
export const createUserRef: CreateUserRef;

export function createUser(vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;
export function createUser(dc: DataConnect, vars: CreateUserVariables): MutationPromise<CreateUserData, CreateUserVariables>;

interface GetMyTailorProfileRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<GetMyTailorProfileData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<GetMyTailorProfileData, undefined>;
  operationName: string;
}
export const getMyTailorProfileRef: GetMyTailorProfileRef;

export function getMyTailorProfile(options?: ExecuteQueryOptions): QueryPromise<GetMyTailorProfileData, undefined>;
export function getMyTailorProfile(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<GetMyTailorProfileData, undefined>;

interface CreateAppointmentRef {
  /* Allow users to create refs without passing in DataConnect */
  (vars: CreateAppointmentVariables): MutationRef<CreateAppointmentData, CreateAppointmentVariables>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect, vars: CreateAppointmentVariables): MutationRef<CreateAppointmentData, CreateAppointmentVariables>;
  operationName: string;
}
export const createAppointmentRef: CreateAppointmentRef;

export function createAppointment(vars: CreateAppointmentVariables): MutationPromise<CreateAppointmentData, CreateAppointmentVariables>;
export function createAppointment(dc: DataConnect, vars: CreateAppointmentVariables): MutationPromise<CreateAppointmentData, CreateAppointmentVariables>;

interface ListMyOrdersRef {
  /* Allow users to create refs without passing in DataConnect */
  (): QueryRef<ListMyOrdersData, undefined>;
  /* Allow users to pass in custom DataConnect instances */
  (dc: DataConnect): QueryRef<ListMyOrdersData, undefined>;
  operationName: string;
}
export const listMyOrdersRef: ListMyOrdersRef;

export function listMyOrders(options?: ExecuteQueryOptions): QueryPromise<ListMyOrdersData, undefined>;
export function listMyOrders(dc: DataConnect, options?: ExecuteQueryOptions): QueryPromise<ListMyOrdersData, undefined>;


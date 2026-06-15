import { CreateUserData, CreateUserVariables, GetMyTailorProfileData, CreateAppointmentData, CreateAppointmentVariables, ListMyOrdersData } from '../';
import { UseDataConnectQueryResult, useDataConnectQueryOptions, UseDataConnectMutationResult, useDataConnectMutationOptions} from '@tanstack-query-firebase/react/data-connect';
import { UseQueryResult, UseMutationResult} from '@tanstack/react-query';
import { DataConnect } from 'firebase/data-connect';
import { FirebaseError } from 'firebase/app';


export function useCreateUser(options?: useDataConnectMutationOptions<CreateUserData, FirebaseError, CreateUserVariables>): UseDataConnectMutationResult<CreateUserData, CreateUserVariables>;
export function useCreateUser(dc: DataConnect, options?: useDataConnectMutationOptions<CreateUserData, FirebaseError, CreateUserVariables>): UseDataConnectMutationResult<CreateUserData, CreateUserVariables>;

export function useGetMyTailorProfile(options?: useDataConnectQueryOptions<GetMyTailorProfileData>): UseDataConnectQueryResult<GetMyTailorProfileData, undefined>;
export function useGetMyTailorProfile(dc: DataConnect, options?: useDataConnectQueryOptions<GetMyTailorProfileData>): UseDataConnectQueryResult<GetMyTailorProfileData, undefined>;

export function useCreateAppointment(options?: useDataConnectMutationOptions<CreateAppointmentData, FirebaseError, CreateAppointmentVariables>): UseDataConnectMutationResult<CreateAppointmentData, CreateAppointmentVariables>;
export function useCreateAppointment(dc: DataConnect, options?: useDataConnectMutationOptions<CreateAppointmentData, FirebaseError, CreateAppointmentVariables>): UseDataConnectMutationResult<CreateAppointmentData, CreateAppointmentVariables>;

export function useListMyOrders(options?: useDataConnectQueryOptions<ListMyOrdersData>): UseDataConnectQueryResult<ListMyOrdersData, undefined>;
export function useListMyOrders(dc: DataConnect, options?: useDataConnectQueryOptions<ListMyOrdersData>): UseDataConnectQueryResult<ListMyOrdersData, undefined>;

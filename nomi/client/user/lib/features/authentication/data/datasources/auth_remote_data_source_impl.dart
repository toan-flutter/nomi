import 'package:dio/dio.dart';

import '../models/auth_user_model.dart';
import 'auth_remote_data_source.dart';

class AuthRemoteDataSourceImpl implements AuthRemoteDataSource {
  AuthRemoteDataSourceImpl({
    required Dio dio,
    required Dio refreshDio,
  })  : _dio = dio,
        _refreshDio = refreshDio;

  final Dio _dio;
  final Dio _refreshDio;

  @override
  Future<void> register({
    required String username,
    required String email,
    required String password,
  }) async {
    await _dio.post(
      '/api/auth/register',
      data: {
        'username': username,
        'email': email,
        'password': password,
      },
    );
  }

  @override
  Future<void> verifyEmail({
    required String email,
    required String otp,
  }) async {
    await _dio.post(
      '/api/auth/verify-email',
      data: {
        'email': email,
        'otp': otp,
      },
    );
  }

  @override
  Future<void> resendOtp({
    required String email,
  }) async {
    await _dio.post(
      '/api/auth/resend-otp',
      data: {
        'email': email,
      },
    );
  }

  @override
  Future<Map<String, dynamic>> login({
    required String email,
    required String password,
  }) async {
    final response = await _dio.post(
      '/api/auth/login',
      data: {
        'email': email,
        'password': password,
      },
    );

    return Map<String, dynamic>.from(response.data as Map);
  }

  @override
  Future<Map<String, dynamic>> refresh({
    required String refreshToken,
  }) async {
    final response = await _refreshDio.post(
      '/api/auth/refresh',
      data: {
        'refreshToken': refreshToken,
      },
    );

    return Map<String, dynamic>.from(response.data as Map);
  }

  @override
  Future<AuthUserModel> getCurrentUser() async {
    final response = await _dio.get('/api/auth/me');

    final data = Map<String, dynamic>.from(response.data as Map);
    final user = Map<String, dynamic>.from(data['user'] as Map);

    return AuthUserModel.fromJson(user);
  }

  @override
  Future<void> logout({
    required String refreshToken,
  }) async {
    await _dio.post(
      '/api/auth/logout',
      data: {
        'refreshToken': refreshToken,
      },
    );
  }
}
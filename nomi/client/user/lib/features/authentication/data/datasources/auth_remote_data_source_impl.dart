import 'package:dio/dio.dart';
import 'package:user/features/authentication/data/datasources/auth_remote_data_source.dart';

// Handles authentication API requests.
class AuthRemoteDataSourceImpl implements AuthRemoteDataSource {
  final Dio dio;

  AuthRemoteDataSourceImpl({
    required this.dio,
  });

  @override
  Future<void> registerWithEmail({
    required String username,
    required String email,
    required String password,
  }) async {
    // Send registration data to the backend.
    await dio.post(
      '/api/auth/register',
      data: {
        'username': username,
        'email': email,
        'password': password,
      },
    );
  }
}
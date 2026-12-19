import '../models/auth_user_model.dart';

abstract class AuthRemoteDataSource {
  Future<void> register({
    required String username,
    required String email,
    required String password,
  });

  Future<void> verifyEmail({
    required String email,
    required String otp,
  });

  Future<void> resendOtp({
    required String email,
  });

  Future<Map<String, dynamic>> login({
    required String email,
    required String password,
  });

  Future<Map<String, dynamic>> refresh({
    required String refreshToken,
  });

  Future<AuthUserModel> getCurrentUser();

  Future<void> logout({
    required String refreshToken,
  });
}
import '../entities/auth_user.dart';

abstract class AuthRepository {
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

  Future<AuthUser> login({
    required String email,
    required String password,
  });

  Future<AuthUser?> autoLogin();

  Future<AuthUser> getCurrentUser();

  Future<void> logout();
}
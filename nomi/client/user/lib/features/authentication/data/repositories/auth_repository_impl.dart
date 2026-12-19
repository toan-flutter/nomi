import 'package:dio/dio.dart';

import '../../../../core/storage/token_storage.dart';
import '../../domain/entities/auth_user.dart';
import '../../domain/repositories/auth_repository.dart';
import '../datasources/auth_remote_data_source.dart';

class AuthRepositoryImpl implements AuthRepository {
  AuthRepositoryImpl({
    required AuthRemoteDataSource remoteDataSource,
    required TokenStorage tokenStorage,
  })  : _remoteDataSource = remoteDataSource,
        _tokenStorage = tokenStorage;

  final AuthRemoteDataSource _remoteDataSource;
  final TokenStorage _tokenStorage;

  @override
  Future<void> register({
    required String username,
    required String email,
    required String password,
  }) {
    return _remoteDataSource.register(
      username: username,
      email: email,
      password: password,
    );
  }

  @override
  Future<void> verifyEmail({
    required String email,
    required String otp,
  }) {
    return _remoteDataSource.verifyEmail(
      email: email,
      otp: otp,
    );
  }

  @override
  Future<void> resendOtp({
    required String email,
  }) {
    return _remoteDataSource.resendOtp(email: email);
  }

  @override
  Future<AuthUser> login({
    required String email,
    required String password,
  }) async {
    final data = await _remoteDataSource.login(
      email: email,
      password: password,
    );

    final accessToken = data['accessToken'];
    final refreshToken = data['refreshToken'];
    final userData = data['user'];

    if (accessToken is! String ||
        refreshToken is! String ||
        userData is! Map) {
      throw const FormatException(
        'Dữ liệu đăng nhập từ máy chủ không hợp lệ.',
      );
    }

    final user = AuthUser(
      id: userData['id'].toString(),
      username: userData['username'] as String,
      email: userData['email'] as String,
    );

    await _tokenStorage.saveTokens(
      accessToken: accessToken,
      refreshToken: refreshToken,
    );

    return user;
  }

  @override
  Future<AuthUser?> autoLogin() async {
    final refreshToken = await _tokenStorage.getRefreshToken();

    if (refreshToken == null || refreshToken.isEmpty) {
      return null;
    }

    try {
      final data = await _remoteDataSource.refresh(
        refreshToken: refreshToken,
      );

      final accessToken = data['accessToken'];
      final newRefreshToken = data['refreshToken'];

      if (accessToken is! String ||
          newRefreshToken is! String) {
        throw const FormatException(
          'Dữ liệu refresh token không hợp lệ.',
        );
      }

      await _tokenStorage.saveTokens(
        accessToken: accessToken,
        refreshToken: newRefreshToken,
      );

      final user = await _remoteDataSource.getCurrentUser();

      return user;
    } on DioException catch (error) {
      if (error.response?.statusCode == 401) {
        await _tokenStorage.clearTokens();
        return null;
      }

      rethrow;
    } on FormatException {
      await _tokenStorage.clearTokens();
      rethrow;
    }
  }

  @override
  Future<AuthUser> getCurrentUser() {
    return _remoteDataSource.getCurrentUser();
  }

  @override
  Future<void> logout() async {
    final refreshToken = await _tokenStorage.getRefreshToken();

    try {
      if (refreshToken != null && refreshToken.isNotEmpty) {
        await _remoteDataSource.logout(
          refreshToken: refreshToken,
        );
      }
    } finally {
      await _tokenStorage.clearTokens();
    }
  }
}
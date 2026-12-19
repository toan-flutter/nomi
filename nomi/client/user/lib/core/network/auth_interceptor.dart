import 'package:dio/dio.dart';

import '../storage/token_storage.dart';

class AuthInterceptor extends Interceptor {
  AuthInterceptor({
    required Dio dio,
    required Dio refreshDio,
    required TokenStorage tokenStorage,
  })  : _dio = dio,
        _refreshDio = refreshDio,
        _tokenStorage = tokenStorage;

  final Dio _dio;
  final Dio _refreshDio;
  final TokenStorage _tokenStorage;

  Future<String?>? _refreshFuture;

  static const _retryKey = 'auth_retry';

  static const Set<String> _excludedPaths = {
    '/api/auth/register',
    '/api/auth/verify-email',
    '/api/auth/resend-otp',
    '/api/auth/login',
    '/api/auth/refresh',
    '/api/auth/logout',
  };

  bool _isExcluded(String path) {
    return _excludedPaths.contains(path);
  }

  @override
  void onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    if (_isExcluded(options.path)) {
      handler.next(options);
      return;
    }

    try {
      final accessToken = await _tokenStorage.getAccessToken();

      if (accessToken != null && accessToken.isNotEmpty) {
        options.headers['Authorization'] = 'Bearer $accessToken';
      }

      handler.next(options);
    } catch (error) {
      handler.reject(
        DioException(
          requestOptions: options,
          error: error,
        ),
      );
    }
  }

  Future<String?> _refreshAccessToken() {
    return _refreshFuture ??= _performRefresh().whenComplete(() {
      _refreshFuture = null;
    });
  }

  Future<String?> _performRefresh() async {
    final refreshToken = await _tokenStorage.getRefreshToken();

    if (refreshToken == null || refreshToken.isEmpty) {
      await _tokenStorage.clearTokens();
      return null;
    }

    try {
      final response = await _refreshDio.post(
        '/api/auth/refresh',
        data: {
          'refreshToken': refreshToken,
        },
      );

      final data = Map<String, dynamic>.from(response.data as Map);

      final accessToken = data['accessToken'];
      final newRefreshToken = data['refreshToken'];

      if (accessToken is! String ||
          newRefreshToken is! String) {
        throw const FormatException(
          'Refresh response không hợp lệ.',
        );
      }

      await _tokenStorage.saveTokens(
        accessToken: accessToken,
        refreshToken: newRefreshToken,
      );

      return accessToken;
    } on DioException catch (error) {
      if (error.response?.statusCode == 401) {
        await _tokenStorage.clearTokens();
        return null;
      }

      rethrow;
    }
  }

  @override
  void onError(
    DioException err,
    ErrorInterceptorHandler handler,
  ) async {
    final request = err.requestOptions;

    if (err.response?.statusCode != 401 ||
        request.extra[_retryKey] == true ||
        _isExcluded(request.path)) {
      handler.next(err);
      return;
    }

    try {
      final newAccessToken = await _refreshAccessToken();

      if (newAccessToken == null) {
        handler.next(err);
        return;
      }

      request.headers['Authorization'] = 'Bearer $newAccessToken';
      request.extra[_retryKey] = true;

      final response = await _dio.fetch<dynamic>(request);

      handler.resolve(response);
    } catch (error) {
      handler.next(
        DioException(
          requestOptions: request,
          error: error,
        ),
      );
    }
  }
}
import 'package:dio/dio.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

import '../../domain/usecases/auto_login_usecase.dart';
import '../../domain/usecases/get_current_user_usecase.dart';
import '../../domain/usecases/login_usecase.dart';
import '../../domain/usecases/logout_usecase.dart';
import '../../domain/usecases/register_usecase.dart';
import '../../domain/usecases/resend_otp_usecase.dart';
import '../../domain/usecases/verify_email_usecase.dart';

import 'auth_event.dart';
import 'auth_state.dart';

class AuthBloc extends Bloc<AuthEvent, AuthState> {
  AuthBloc({
    required AutoLoginUseCase autoLoginUseCase,
    required GetCurrentUserUseCase getCurrentUserUseCase,
    required LoginUseCase loginUseCase,
    required LogoutUseCase logoutUseCase,
    required RegisterUseCase registerUseCase,
    required ResendOtpUseCase resendOtpUseCase,
    required VerifyEmailUseCase verifyEmailUseCase,
  })  : _autoLoginUseCase = autoLoginUseCase,
        _getCurrentUserUseCase = getCurrentUserUseCase,
        _loginUseCase = loginUseCase,
        _logoutUseCase = logoutUseCase,
        _registerUseCase = registerUseCase,
        _resendOtpUseCase = resendOtpUseCase,
        _verifyEmailUseCase = verifyEmailUseCase,
        super(const AuthInitial()) {
    on<AuthStartupRequested>(_onStartup);
    on<AuthRetryStartupRequested>(_onStartup);
    on<RegisterRequested>(_onRegister);
    on<VerifyEmailRequested>(_onVerifyEmail);
    on<ResendOtpRequested>(_onResendOtp);
    on<LoginRequested>(_onLogin);
    on<GetCurrentUserRequested>(_onGetCurrentUser);
    on<LogoutRequested>(_onLogout);
  }

  final AutoLoginUseCase _autoLoginUseCase;
  final GetCurrentUserUseCase _getCurrentUserUseCase;
  final LoginUseCase _loginUseCase;
  final LogoutUseCase _logoutUseCase;
  final RegisterUseCase _registerUseCase;
  final ResendOtpUseCase _resendOtpUseCase;
  final VerifyEmailUseCase _verifyEmailUseCase;

  Future<void> _onStartup(
    AuthEvent event,
    Emitter<AuthState> emit,
  ) async {
    emit(const AuthLoading());

    try {
      final user = await _autoLoginUseCase();

      if (user == null) {
        emit(const AuthUnauthenticated());
      } else {
        emit(AuthAuthenticated(user));
      }
    } catch (error) {
      emit(AuthStartupFailure(_getErrorMessage(error)));
    }
  }

  Future<void> _onRegister(
    RegisterRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(const AuthLoading());

    try {
      await _registerUseCase(
        username: event.username,
        email: event.email,
        password: event.password,
      );

      emit(const AuthRegisterSuccess());
    } catch (error) {
      emit(AuthFailure(_getErrorMessage(error)));
    }
  }

  Future<void> _onVerifyEmail(
    VerifyEmailRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(const AuthLoading());

    try {
      await _verifyEmailUseCase(
        email: event.email,
        otp: event.otp,
      );

      emit(const AuthVerifyEmailSuccess());
    } catch (error) {
      emit(AuthFailure(_getErrorMessage(error)));
    }
  }

  Future<void> _onResendOtp(
    ResendOtpRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(const AuthLoading());

    try {
      await _resendOtpUseCase(email: event.email);

      emit(const AuthResendOtpSuccess());
    } catch (error) {
      emit(AuthFailure(_getErrorMessage(error)));
    }
  }

  Future<void> _onLogin(
    LoginRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(const AuthLoading());

    try {
      final user = await _loginUseCase(
        email: event.email,
        password: event.password,
      );

      emit(AuthAuthenticated(user));
    } catch (error) {
      emit(AuthFailure(_getErrorMessage(error)));
    }
  }

  Future<void> _onGetCurrentUser(
    GetCurrentUserRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(const AuthLoading());

    try {
      final user = await _getCurrentUserUseCase();

      emit(AuthAuthenticated(user));
    } catch (error) {
      emit(AuthFailure(_getErrorMessage(error)));
    }
  }

  Future<void> _onLogout(
    LogoutRequested event,
    Emitter<AuthState> emit,
  ) async {
    emit(const AuthLoading());

    try {
      await _logoutUseCase();
    } catch (_) {
      // The repository clears local tokens even if the API request fails.
    }

    emit(const AuthLoggedOut());
  }

  String _getErrorMessage(Object error) {
    if (error is DioException) {
      final responseData = error.response?.data;

      if (responseData is Map &&
          responseData['message'] is String) {
        return responseData['message'] as String;
      }

      if (error.type == DioExceptionType.connectionError ||
          error.type == DioExceptionType.connectionTimeout ||
          error.type == DioExceptionType.receiveTimeout) {
        return 'Không thể kết nối máy chủ. Vui lòng thử lại.';
      }

      return error.message ?? 'Đã xảy ra lỗi.';
    }

    if (error is FormatException) {
      return error.message;
    }

    return 'Đã xảy ra lỗi. Vui lòng thử lại.';
  }
}
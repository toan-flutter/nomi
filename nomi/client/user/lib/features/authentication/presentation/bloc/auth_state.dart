import '../../domain/entities/auth_user.dart';

abstract class AuthState {
  const AuthState();
}

class AuthInitial extends AuthState {
  const AuthInitial();
}

class AuthLoading extends AuthState {
  const AuthLoading();
}

class AuthUnauthenticated extends AuthState {
  const AuthUnauthenticated();
}

class AuthAuthenticated extends AuthState {
  const AuthAuthenticated(this.user);

  final AuthUser user;
}

class AuthRegisterSuccess extends AuthState {
  const AuthRegisterSuccess();
}

class AuthVerifyEmailSuccess extends AuthState {
  const AuthVerifyEmailSuccess();
}

class AuthResendOtpSuccess extends AuthState {
  const AuthResendOtpSuccess();
}

class AuthLoggedOut extends AuthState {
  const AuthLoggedOut();
}

class AuthStartupFailure extends AuthState {
  const AuthStartupFailure(this.message);

  final String message;
}

class AuthFailure extends AuthState {
  const AuthFailure(this.message);

  final String message;
}
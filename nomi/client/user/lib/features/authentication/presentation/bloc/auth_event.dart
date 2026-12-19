abstract class AuthEvent {
  const AuthEvent();
}

class AuthStartupRequested extends AuthEvent {
  const AuthStartupRequested();
}

class AuthRetryStartupRequested extends AuthEvent {
  const AuthRetryStartupRequested();
}

class RegisterRequested extends AuthEvent {
  const RegisterRequested({
    required this.username,
    required this.email,
    required this.password,
  });

  final String username;
  final String email;
  final String password;
}

class VerifyEmailRequested extends AuthEvent {
  const VerifyEmailRequested({
    required this.email,
    required this.otp,
  });

  final String email;
  final String otp;
}

class ResendOtpRequested extends AuthEvent {
  const ResendOtpRequested({
    required this.email,
  });

  final String email;
}

class LoginRequested extends AuthEvent {
  const LoginRequested({
    required this.email,
    required this.password,
  });

  final String email;
  final String password;
}

class GetCurrentUserRequested extends AuthEvent {
  const GetCurrentUserRequested();
}

class LogoutRequested extends AuthEvent {
  const LogoutRequested();
}
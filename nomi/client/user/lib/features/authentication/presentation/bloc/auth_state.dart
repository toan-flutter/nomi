// Base class for authentication states.
abstract class AuthState {
  const AuthState();
}

// Initial authentication state.
class AuthInitial extends AuthState {
  const AuthInitial();
}

// Identifies the authentication action.
enum AuthAction {
  register,
}

// Indicates that an authentication action is in progress.
class AuthLoading extends AuthState {
  final AuthAction action;

  const AuthLoading({
    required this.action,
  });
}

// Indicates that an authentication action succeeded.
class AuthSuccess extends AuthState {
  final AuthAction action;
  final String message;

  const AuthSuccess({
    required this.action,
    required this.message,
  });
}

// Indicates that an authentication action failed.
class AuthFailure extends AuthState {
  final AuthAction action;
  final String message;

  const AuthFailure({
    required this.action,
    required this.message,
  });
} 
// Base class for authentication events.
abstract class AuthEvent {
  const AuthEvent();
}

// Represents a registration request from the UI.
class RegisterSubmitted extends AuthEvent {
  final String username;
  final String email;
  final String password;

  const RegisterSubmitted({
    required this.username,
    required this.email,
    required this.password,
  });
}
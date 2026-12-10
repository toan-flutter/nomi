import 'package:user/features/authentication/domain/repositories/auth_repository.dart';

// Handles the business logic for email registration.
class RegisterWithEmailUseCase {
  final AuthRepository repository;

  const RegisterWithEmailUseCase(this.repository);

  Future<void> call({
    required String username,
    required String email,
    required String password,
  }) {
    // Execute registration through the repository.
    return repository.registerWithEmail(
      username: username,
      email: email,
      password: password,
    );
  }
}

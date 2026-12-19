import '../repositories/auth_repository.dart';

class RegisterUseCase {
  RegisterUseCase(this._repository);

  final AuthRepository _repository;

  Future<void> call({
    required String username,
    required String email,
    required String password,
  }) {
    return _repository.register(
      username: username,
      email: email,
      password: password,
    );
  }
}
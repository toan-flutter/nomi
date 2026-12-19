import '../repositories/auth_repository.dart';

class VerifyEmailUseCase {
  VerifyEmailUseCase(this._repository);

  final AuthRepository _repository;

  Future<void> call({
    required String email,
    required String otp,
  }) {
    return _repository.verifyEmail(
      email: email,
      otp: otp,
    );
  }
}
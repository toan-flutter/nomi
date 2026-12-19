import '../repositories/auth_repository.dart';

class ResendOtpUseCase {
  ResendOtpUseCase(this._repository);

  final AuthRepository _repository;

  Future<void> call({
    required String email,
  }) {
    return _repository.resendOtp(email: email);
  }
}
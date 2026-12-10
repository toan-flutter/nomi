// Defines the authentication API operations.
abstract class AuthRemoteDataSource {
  Future<void> registerWithEmail({
    required String username,
    required String email,
    required String password,
  });
}
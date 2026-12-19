import 'package:user/features/authentication/data/datasources/auth_remote_data_source.dart';
import 'package:user/features/authentication/domain/repositories/auth_repository.dart';

// Implements authentication operations using the data source.
class AuthRepositoryImpl implements AuthRepository {
  final AuthRemoteDataSource remoteDataSource;

  AuthRepositoryImpl({
    required this.remoteDataSource,
  });

  @override
  Future<void> registerWithEmail({
    required String username,
    required String email,
    required String password,
  }) async {
    // Forward registration data to the remote data source.
    await remoteDataSource.registerWithEmail(
      username: username,
      email: email,
      password: password,
    );
  }
}
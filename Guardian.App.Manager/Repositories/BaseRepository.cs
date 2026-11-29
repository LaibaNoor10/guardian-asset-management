using Dapper;
using Guardian.App.Database.Data;
using System.Data;

namespace Guardian.App.Manager.Repositories
{
    public abstract class BaseRepository
    {
        private readonly DapperContext _context;
        protected BaseRepository(DapperContext context)
        {
            _context = context;
        }

        protected IEnumerable<T> Query<T>(string storedProcedure, object? parameters = null)
        {
            using var connection = _context.CreateConnection();
            return connection.Query<T>(storedProcedure, parameters, commandType: CommandType.StoredProcedure);
        }

        protected T? QueryFirstOrDefault<T>(string storedProcedure, object? parameters = null)
        {
            using var connection = _context.CreateConnection();
            return connection.QueryFirstOrDefault<T>(storedProcedure, parameters, commandType: CommandType.StoredProcedure);
        }

        protected int Execute(string storedProcedure, object? parameters = null)
        {
            using var connection = _context.CreateConnection();
            return connection.Execute(storedProcedure, parameters, commandType: CommandType.StoredProcedure);
        }

        protected T? ExecuteScalar<T>(string storedProcedure, object? parameters = null)
        {
            using var connection = _context.CreateConnection();
            return connection.ExecuteScalar<T>(storedProcedure, parameters, commandType: CommandType.StoredProcedure);
        }
        protected TResult QueryMultiple<TResult>(string storedProcedure, object? parameters , Func<SqlMapper.GridReader, TResult> map)
        {
            using var connection = _context.CreateConnection();
            using var result = connection.QueryMultiple(storedProcedure, parameters, commandType: CommandType.StoredProcedure);
            return map(result);
        }
    }
}

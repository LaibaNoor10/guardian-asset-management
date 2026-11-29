using Guardian.App.Entities.Models;
using Guardian.App.Database.Data;
using Guardian.App.Manager.Interfaces;

namespace Guardian.App.Manager.Repositories
{
    public class DashboardRepository: BaseRepository,IDashboardRepository
    {
        public DashboardRepository(DapperContext context) : base(context)
        {

        }
        public Proc_Dashboard? Dashboard(int userId)
        {
            return QueryMultiple("Proc_GetDashboardData",new 
            { 
                UserID = userId 
            },
            result =>
            {
                var dashboard = result.Read<Proc_Dashboard>().FirstOrDefault();
                if (dashboard == null)
                return null;
                
                dashboard.AssetsGrowth = result.Read<AssetsGrowth>().ToList();
                
                dashboard.RecentActivities = result.Read<RecentActivity>().ToList();
                
                return dashboard;
            });
        }
    }
}

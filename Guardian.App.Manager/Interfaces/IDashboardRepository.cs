using Guardian.App.Entities.Models;

namespace Guardian.App.Manager.Interfaces
{
    public interface IDashboardRepository
    {
        Proc_Dashboard? Dashboard(int userId);

    }
}

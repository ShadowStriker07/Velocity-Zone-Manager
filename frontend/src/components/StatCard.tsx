import { Card, CardContent, Typography, Box } from "@mui/material";
import ApartmentIcon from "@mui/icons-material/Apartment";

interface Props {
  title: string;
  value: number | string;
  color: string;
}

function StatCard({ title, value, color }: Props) {
  return (
    <Card
      sx={{
        borderRadius: 4,
        boxShadow: 6,
        bgcolor: color,
        color: "white",
        transition: "0.3s",
        "&:hover": {
          transform: "translateY(-6px)",
        },
      }}
    >
      <CardContent>
        <Box
          display="flex"
          justifyContent="space-between"
          alignItems="center"
        >
          <Typography variant="h6">{title}</Typography>

          <ApartmentIcon fontSize="large" />
        </Box>

        <Typography
          variant="h2"
          sx={{
            mt: 3,
            fontWeight: "bold",
          }}
        >
          {value}
        </Typography>
      </CardContent>
    </Card>
  );
}

export default StatCard;
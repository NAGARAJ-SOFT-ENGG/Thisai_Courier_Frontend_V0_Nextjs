
export const getRequiredFields = (config, formData, userRole) => {
  let requiredFields = [...(config.fields?.firstSet || config.fields)];

  if (!["thisai", "associate"].includes(userRole)) {
    requiredFields = requiredFields.filter(
      (field) => field !== "customer_category" && field !== "agent_category"
    );
  }

  if (formData.customer_personal === "corporate") {
    requiredFields.push(...(config.fields?.thirdSet || []));
  }

  return requiredFields;
};
